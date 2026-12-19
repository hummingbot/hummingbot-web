// Server-side compaction of the daily datasets. The raw by-exchange and
// by-version feeds are multi-MB of long-format JSON; embedding them in the
// page made the HTML ~4MB. Charts can only ever stack a handful of series,
// so the page ships:
//   - columnar per-date series for the top connectors/versions (dates listed
//     once, volumes as rounded ints, null where a series has no row)
//   - per-scope "others" rollups so total bar heights stay EXACT even though
//   - the long tail isn't shipped per-connector
//   - an all-time totals list for the filter panel / universe
// Anything a user selects beyond the shipped set is fetched on demand via
// /api/by-exchange?exchanges=…

import type {
  ByExchangePoint,
  ByVersionPoint,
  HourlyExchangePoint,
  HourlyVersionPoint,
} from "./api";
import { isProduction, isOfficial, canonicalConnector } from "./exchanges";

export interface Packed {
  dates: string[]; // sorted; the categorical axis and gap-detection source
  exchanges: Record<string, (number | null)[]>; // aligned to dates
  othersOfficial: (number | null)[]; // official connectors beyond `exchanges`
  othersAll: (number | null)[]; // all production connectors beyond `exchanges`
  totals: [string, number][]; // every production connector, all-time, desc
  versions: Record<string, (number | null)[]>; // aligned to dates
}

const TOP_EXCHANGES = 30;
const TOP_VERSIONS = 12;
const RECENT_DAYS = 30; // a recency cut keeps current-era series shippable

function topKeys(sums: Map<string, number>, n: number): string[] {
  return Array.from(sums.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k]) => k);
}

function sumInto(map: Map<string, number>, key: string, v: number) {
  map.set(key, (map.get(key) ?? 0) + v);
}

export function pack(byExchange: ByExchangePoint[], byVersion: ByVersionPoint[]): Packed {
  // isProduction MUST see the raw name (testnet markers live in the chain/
  // network suffix); canonicalConnector then folds gateway chain/network
  // variants (uniswap/clmm_ethereum_base, …) into one `<dex>/<type>` series.
  const rows = byExchange
    .filter((r) => isProduction(r.exchange))
    .map((r) => ({ ...r, exchange: canonicalConnector(r.exchange) }));

  const dates = Array.from(new Set(rows.map((r) => r.date))).sort();
  const dateIdx = new Map(dates.map((d, i) => [d, i]));
  const recentCutoff = dates[Math.max(0, dates.length - RECENT_DAYS)] ?? "";

  const allTime = new Map<string, number>();
  const recent = new Map<string, number>();
  const allTimeOfficial = new Map<string, number>();
  for (const r of rows) {
    sumInto(allTime, r.exchange, r.volume_usdt);
    if (r.date >= recentCutoff) sumInto(recent, r.exchange, r.volume_usdt);
    if (isOfficial(r.exchange)) sumInto(allTimeOfficial, r.exchange, r.volume_usdt);
  }

  // Shipped set: heavyweights overall + per-scope + per-era, so the default
  // top-8 stacks and the top-25 rankings resolve from shipped data in every
  // range/scope combination that matters.
  const shipped = new Set([
    ...topKeys(allTime, TOP_EXCHANGES),
    ...topKeys(recent, TOP_EXCHANGES),
    ...topKeys(allTimeOfficial, TOP_EXCHANGES),
  ]);

  const blank = () => new Array<number | null>(dates.length).fill(null);
  const exchanges: Record<string, (number | null)[]> = {};
  for (const e of shipped) exchanges[e] = blank();
  const othersOfficial = blank();
  const othersAll = blank();

  for (const r of rows) {
    const i = dateIdx.get(r.date)!;
    const v = Math.round(r.volume_usdt);
    if (shipped.has(r.exchange)) {
      exchanges[r.exchange][i] = (exchanges[r.exchange][i] ?? 0) + v;
    } else {
      othersAll[i] = (othersAll[i] ?? 0) + v;
      if (isOfficial(r.exchange)) othersOfficial[i] = (othersOfficial[i] ?? 0) + v;
    }
  }

  const totals: [string, number][] = Array.from(allTime.entries())
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .map(([e, v]) => [e, Math.round(v)]);

  // Versions: same recency union (new releases dominate recent ranges but
  // not all-time sums). No production filter — versions have no exchange.
  const vAllTime = new Map<string, number>();
  const vRecent = new Map<string, number>();
  for (const r of byVersion) {
    sumInto(vAllTime, r.version, r.volume_usdt);
    if (r.date >= recentCutoff) sumInto(vRecent, r.version, r.volume_usdt);
  }
  const shippedVersions = new Set([
    ...topKeys(vAllTime, TOP_VERSIONS),
    ...topKeys(vRecent, TOP_VERSIONS),
  ]);
  const versions: Record<string, (number | null)[]> = {};
  for (const v of shippedVersions) versions[v] = blank();
  for (const r of byVersion) {
    if (!shippedVersions.has(r.version)) continue;
    const i = dateIdx.get(r.date);
    if (i === undefined) continue; // version-only date outside the exchange axis
    versions[r.version][i] = (versions[r.version][i] ?? 0) + Math.round(r.volume_usdt);
  }

  return { dates, exchanges, othersOfficial, othersAll, totals, versions };
}

// ── hourly pack (1D + 7D ranges) ─────────────────────────────────────────────

export interface PackedHours {
  hours: string[]; // complete axis, oldest → newest; empty hours stay null
  exchanges: Record<string, (number | null)[]>; // every connector with data
  versions: Record<string, (number | null)[]>;
}

const HOUR_MS = 3_600_000;

/** Columnar-pack the hourly feeds over a COMPLETE hour axis ending at the
 *  newest bucket. Hours with no data keep nulls in every series — that is
 *  what renders the collection-pause shading at hourly resolution. Unlike
 *  the daily pack there is no top-N cut: only connectors active in the
 *  window appear, which is naturally small. */
export function packHours(
  byExchange: HourlyExchangePoint[],
  byVersion: HourlyVersionPoint[],
  hours = 168,
): PackedHours {
  const exRows = byExchange
    .filter((r) => isProduction(r.exchange))
    .map((r) => ({ ...r, exchange: canonicalConnector(r.exchange) }));
  const newest = [...exRows.map((r) => r.hour), ...byVersion.map((r) => r.hour)]
    .reduce((a, b) => (a > b ? a : b), "");
  const end = newest ? new Date(newest).getTime() : NaN;
  const axis: string[] = [];
  if (!Number.isNaN(end)) {
    for (let i = hours - 1; i >= 0; i--) {
      axis.push(new Date(end - i * HOUR_MS).toISOString().slice(0, 16) + ":00+00:00");
    }
  }
  const idx = new Map(axis.map((h, i) => [h, i]));
  const norm = (iso: string) => iso.slice(0, 16) + ":00+00:00";

  const exchanges: Record<string, (number | null)[]> = {};
  for (const r of exRows) {
    const i = idx.get(norm(r.hour));
    if (i === undefined) continue;
    (exchanges[r.exchange] ??= new Array(axis.length).fill(null))[i] =
      (exchanges[r.exchange][i] ?? 0) + Math.round(r.volume_usdt);
  }
  const versions: Record<string, (number | null)[]> = {};
  for (const r of byVersion) {
    const i = idx.get(norm(r.hour));
    if (i === undefined) continue;
    (versions[r.version] ??= new Array(axis.length).fill(null))[i] =
      (versions[r.version][i] ?? 0) + Math.round(r.volume_usdt);
  }
  return { hours: axis, exchanges, versions };
}
