// Typed fetch helpers for the read-api. All requests use ISR (revalidate 300s)
// so the page refreshes roughly once per snapshot window without rebuilds.

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "https://api.coinalpha.com";
const REVALIDATE = 300;

export interface Summary {
  volume_24h: number;
  volume_30d: number;
  volume_all_time: number;
  active_instances: number;
  total_instances: number;
  exchange_count: number;
  latest_snapshot: string | null;
}

export interface ByExchangePoint {
  date: string;
  exchange: string;
  volume_usdt: number;
}

export interface ByVersionPoint {
  date: string;
  version: string;
  volume_usdt: number;
}

export interface InstanceConnector {
  exchange: string;
  volume_usdt: number;
  first_day: string;
  last_day: string;
}

export interface InstanceReport {
  received_at: string;
  exchange: string;
  version: string;
  volume_usdt: number;
}

export interface InstanceSeriesPoint {
  bucket: string; // ISO; hourly buckets carry "T", daily buckets are YYYY-MM-DD
  exchange: string;
  volume_usdt: number;
}

export interface InstanceLookup {
  instance_id: string;
  granularity: "hour" | "day";
  connectors: InstanceConnector[];
  series: InstanceSeriesPoint[];
  reports: InstanceReport[];
  reports_truncated: boolean;
  reports_cap: number;
}

/** Per-instance self-lookup. Client-triggered (user types an id), so this is a
 *  plain uncached fetch rather than the ISR `get` helper. `from`/`to` are
 *  YYYY-MM-DD; omit for the full available history. */
export async function getInstance(
  id: string,
  from?: string,
  to?: string,
): Promise<InstanceLookup> {
  const params = new URLSearchParams({ id });
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const res = await fetch(`${BASE}/api/instance?${params}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`read-api /api/instance -> ${await errorMessage(res)}`);
  return res.json() as Promise<InstanceLookup>;
}

/** Error message from a failed response; tolerates non-JSON bodies (proxies). */
async function errorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json();
    if (body && typeof body.error === "string") return body.error;
  } catch {
    // HTML error page from a proxy, empty body, etc.
  }
  return `HTTP ${res.status}`;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: REVALIDATE } });
  if (!res.ok) throw new Error(`read-api ${path} -> ${await errorMessage(res)}`);
  return res.json() as Promise<T>;
}

export const getSummary = async (): Promise<Summary> => {
  const s = await get<Summary>("/api/summary");
  if (typeof s.total_instances !== "number") {
    throw new Error(
      "read-api /api/summary is missing total_instances — the box needs the latest read-api build",
    );
  }
  return s;
};
export const getByExchange = () => get<ByExchangePoint[]>("/api/by-exchange");
export const getByVersion = () => get<ByVersionPoint[]>("/api/by-version");

/** Daily series for specific connectors — used client-side when a selection
 *  goes beyond the connectors shipped with the page. */
export const getByExchangeFor = (names: string[]) =>
  get<ByExchangePoint[]>(`/api/by-exchange?exchanges=${encodeURIComponent(names.join(","))}`);

export interface HourlyExchangePoint {
  hour: string;
  exchange: string;
  volume_usdt: number;
}

export interface HourlyVersionPoint {
  hour: string;
  version: string;
  volume_usdt: number;
}

export interface Hourly {
  byExchange: HourlyExchangePoint[];
  byVersion: HourlyVersionPoint[];
}

/** Hourly rollups for the 1D and 7D ranges (168h = the endpoint max).
 *  Throws if the read-api lacks the endpoints — the page catches this and
 *  renders those ranges with an explicit "hourly feed unavailable" state. */
export async function getHourly(): Promise<Hourly> {
  const [byExchange, byVersion] = await Promise.all([
    get<HourlyExchangePoint[]>("/api/by-exchange-hourly?hours=168"),
    get<HourlyVersionPoint[]>("/api/by-version-hourly?hours=168"),
  ]);
  return { byExchange, byVersion };
}

export interface ConnectorStat {
  exchange: string;
  instances: number;
  volume_usdt: number;
}

export interface ConnectorStats {
  connectors: ConnectorStat[];
  /** Distinct instances across the whole filter — not the column sum, since
   *  one instance can trade on several connectors. */
  instances: number;
  volume_usdt: number;
}

/** Range-level distinct-instance counts per connector and across the filter.
 *  `query` mirrors the chart window: `hours=24|168` or `from=YYYY-MM-DD`
 *  (empty = all time), plus optional `exchanges=a,b`. */
export const getConnectorStats = (query: string) =>
  get<ConnectorStats>(`/api/connector-stats${query ? `?${query}` : ""}`);

export interface RecentSnapshot {
  received_at: string;
  exchange: string;
  version: string;
  instance_id: string;
  volume_usdt: number;
}

export interface ActivityBucket {
  bucket: string;
  snapshots: number;
  instances: number;
  volume_usdt: number;
}

/** Per-minute ingest buckets for the activity strip — uncached, polls live. */
export async function getActivity(minutes = 60): Promise<ActivityBucket[]> {
  const res = await fetch(`${BASE}/api/recent-activity?minutes=${minutes}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`read-api /api/recent-activity -> ${await errorMessage(res)}`);
  return res.json() as Promise<ActivityBucket[]>;
}

/** Client-side live feed — uncached so the list moves between polls. */
export async function getRecent(limit = 12): Promise<RecentSnapshot[]> {
  const res = await fetch(`${BASE}/api/recent?limit=${limit}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`read-api /api/recent -> ${await errorMessage(res)}`);
  return res.json() as Promise<RecentSnapshot[]>;
}

/** Drill-down: every snapshot ingested during one minute (ISO timestamp). */
export async function getRecentMinute(minuteIso: string): Promise<RecentSnapshot[]> {
  const res = await fetch(`${BASE}/api/recent?minute=${encodeURIComponent(minuteIso)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`read-api /api/recent -> ${await errorMessage(res)}`);
  return res.json() as Promise<RecentSnapshot[]>;
}

/** Server-side minute fetch for the snapshot page. Closed minutes are
 *  immutable, so they cache hard; the in-progress minute stays fresh. */
export async function getRecentMinuteServer(
  minuteIso: string,
  closed: boolean,
): Promise<RecentSnapshot[]> {
  const res = await fetch(`${BASE}/api/recent?minute=${encodeURIComponent(minuteIso)}`, {
    next: { revalidate: closed ? 86400 : 15 },
  });
  if (!res.ok) throw new Error(`read-api /api/recent -> ${await errorMessage(res)}`);
  return res.json() as Promise<RecentSnapshot[]>;
}

// ── admin: exclusions (client-side, token-gated, uncached) ───────────────────

export type ExclusionKind = "exchange" | "instance";

export interface AdminConnector {
  exchange: string;
  volume_all_time: number;
  excluded: boolean;
  reason: string | null;
}

export interface AdminInstance {
  instance_id: string;
  exchange: string;
  volume: number;
  excluded: boolean;
  reason: string | null;
}

async function authedGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: "no-store",
    headers: { "X-Admin-Token": token },
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  return res.json() as Promise<T>;
}

export interface AdminFilter {
  connector?: string; // substring (ILIKE) connector-name filter
  minVolume?: number; // volume floor; 0 (default) means no floor
}

function adminQuery(f?: AdminFilter): string {
  const q = new URLSearchParams();
  if (f?.connector?.trim()) q.set("connector", f.connector.trim());
  if (f?.minVolume && f.minVolume > 0) q.set("min_volume", String(f.minVolume));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Token-gated: full connector universe with all-time volume + excluded flag. */
export const fetchConnectors = (token: string, filter?: AdminFilter) =>
  authedGet<AdminConnector[]>(`/api/admin/connectors${adminQuery(filter)}`, token);

/** Token-gated: top live instances by volume, with connector + excluded flag. */
export const fetchInstances = (token: string, filter?: AdminFilter) =>
  authedGet<AdminInstance[]>(`/api/admin/instances${adminQuery(filter)}`, token);

export async function addExclusion(
  token: string,
  kind: ExclusionKind,
  value: string,
  reason: string,
): Promise<void> {
  const res = await fetch(`${BASE}/api/admin/exclusions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Admin-Token": token },
    body: JSON.stringify({ kind, value, reason }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}

export async function removeExclusion(
  token: string,
  kind: ExclusionKind,
  value: string,
): Promise<void> {
  const qs = `kind=${kind}&value=${encodeURIComponent(value)}`;
  const res = await fetch(`${BASE}/api/admin/exclusions?${qs}`, {
    method: "DELETE",
    headers: { "X-Admin-Token": token },
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}
