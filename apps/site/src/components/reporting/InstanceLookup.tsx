"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import OfficialBadge from "@/components/reporting/OfficialBadge";
import {
  StackedBars,
  Legend,
  seriesColors,
  type Row,
  type Series,
} from "@/components/reporting/charts";
import { getInstance, type InstanceLookup } from "@/lib/reporting/api";
import { canonicalConnector, isOfficial } from "@/lib/reporting/exchanges";
import { usdFull, count, tickDate, tickHour } from "@/lib/reporting/format";

// Connector volume reaches back over the whole range (daily aggregate, kept
// forever); the per-report list is bounded by the raw 90-day retention. ALL
// omits `from` so the server returns the instance's full available history.
const RANGES = [
  { label: "1D", days: 1 },
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "1Y", days: 365 },
  { label: "ALL", days: Infinity },
];
const DEFAULT_RANGE = 0; // 1D — mirror the home page's default
const PAGE_SIZE = 50;

/** today − days, as YYYY-MM-DD (UTC); undefined for an unbounded range. */
function fromDate(days: number): string | undefined {
  if (!isFinite(days)) return undefined;
  return new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
}

/** "2026-06-11T06:00:42+00:00" -> "Jun 11, 2026 06:00:42 UTC" */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function stamp(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${MONTHS[+m - 1]} ${+d}, ${y} ${iso.slice(11, 19)} UTC`;
}

/** Fold raw per-(chain/network) connector rows into canonical <dex>/<type>
 *  series, mirroring the dashboard, and rank them by volume. */
function byConnector(data: InstanceLookup) {
  const sums = new Map<string, number>();
  for (const c of data.connectors) {
    const key = canonicalConnector(c.exchange);
    sums.set(key, (sums.get(key) ?? 0) + c.volume_usdt);
  }
  const total = Array.from(sums.values()).reduce((a, b) => a + b, 0) || 1;
  return Array.from(sums.entries())
    .map(([exchange, volume]) => ({ exchange, volume, share: (volume / total) * 100 }))
    .sort((a, b) => b.volume - a.volume);
}

/** Stable hour key so generated axis slots match server buckets exactly. */
function hourKey(iso: string): string {
  return iso.slice(0, 13) + ":00:00+00:00";
}

/** Pivot the time series into stacked-bar rows over a complete axis (empty
 *  buckets stay null so spacing is true), keyed by canonical connector. */
function buildChart(data: InstanceLookup): { series: Series; keys: string[] } {
  if (data.series.length === 0) return { series: { rows: [], blocks: [] }, keys: [] };
  const hourly = data.granularity === "hour";
  const byBucket = new Map<string, Row>();
  const totals = new Map<string, number>();
  for (const p of data.series) {
    const bucket = hourly ? hourKey(p.bucket) : p.bucket;
    const key = canonicalConnector(p.exchange);
    let row = byBucket.get(bucket);
    if (!row) {
      row = { date: bucket };
      byBucket.set(bucket, row);
    }
    row[key] = ((row[key] as number) ?? 0) + p.volume_usdt;
    totals.set(key, (totals.get(key) ?? 0) + p.volume_usdt);
  }
  const keys = Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);

  // Complete the axis between the first and last populated bucket.
  const present = Array.from(byBucket.keys()).sort();
  const step = hourly ? 3_600_000 : 86_400_000;
  const first = new Date(present[0]).getTime();
  const last = new Date(present[present.length - 1]).getTime();
  const rows: Row[] = [];
  for (let t = first; t <= last; t += step) {
    const iso = new Date(t).toISOString();
    const bucket = hourly ? hourKey(iso) : iso.slice(0, 10);
    rows.push(byBucket.get(bucket) ?? { date: bucket });
  }
  return { series: { rows, blocks: [] }, keys };
}

function InstanceView() {
  const router = useRouter();
  const params = useSearchParams();

  const [input, setInput] = useState(() => params.get("id") ?? "");
  const [queried, setQueried] = useState(() => params.get("id")?.trim() ?? "");
  const [rangeIdx, setRangeIdx] = useState(() => {
    const r = params.get("range")?.toUpperCase();
    const i = RANGES.findIndex((x) => x.label === r);
    return i >= 0 ? i : DEFAULT_RANGE;
  });
  const [data, setData] = useState<InstanceLookup | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // reports controls
  const [reportConnector, setReportConnector] = useState("");
  const [page, setPage] = useState(0);

  // Fetch whenever the submitted id or range changes, and keep the URL in sync
  // so any lookup is linkable (?id=…&range=…).
  useEffect(() => {
    if (!queried) return;
    const q = new URLSearchParams({ id: queried, range: RANGES[rangeIdx].label });
    router.replace(`/reporting/instance?${q}`, { scroll: false });
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- as in reporting-v2: resets the view per lookup
    setLoading(true);
    setError(null);
    getInstance(queried, fromDate(RANGES[rangeIdx].days))
      .then((res) => {
        if (!alive) return;
        setData(res);
        setPage(0);
        setReportConnector("");
      })
      .catch((e) => {
        if (!alive) return;
        setData(null);
        setError(e instanceof Error ? e.message : "lookup failed");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [queried, rangeIdx, router]);

  const connectors = useMemo(() => (data ? byConnector(data) : []), [data]);
  const totalVolume = connectors.reduce((a, c) => a + c.volume, 0);
  const { series, keys } = useMemo(
    () => (data ? buildChart(data) : { series: { rows: [], blocks: [] }, keys: [] }),
    [data],
  );
  const colorOf = useMemo(() => seriesColors(keys), [keys]);
  const axisTick =
    data?.granularity === "hour"
      ? tickHour
      : (d: string) => tickDate(d, series.rows.length > 120);

  const filteredReports = useMemo(() => {
    if (!data) return [];
    if (!reportConnector) return data.reports;
    return data.reports.filter((r) => canonicalConnector(r.exchange) === reportConnector);
  }, [data, reportConnector]);
  const pageCount = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const pageRows = filteredReports.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const empty = data && data.connectors.length === 0 && data.reports.length === 0;

  return (
    <>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 md:px-6">
        {/* ── hero + breadcrumb ─────────────────────────────────── */}
        <section className="relative py-12 md:py-16">
          <div className="hero-grid" />
          <div className="relative">
            <nav className="reveal flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
              <Link href="/reporting" className="text-muted-foreground transition-colors hover:text-primary">
                Reporting
              </Link>
              <span className="text-muted-foreground/40">/</span>
              <span className="text-primary">Instance</span>
            </nav>
            <h1
              className="reveal mt-3 text-4xl font-bold tracking-tighter text-foreground md:text-5xl"
              style={{ animationDelay: "60ms" }}
            >
              Instance lookup
            </h1>
            <p
              className="reveal mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: "120ms" }}
            >
              Enter your anonymous instance ID to see the volume your bot has reported by
              connector, and the individual reports it has sent with timestamps.
            </p>
          </div>
        </section>

        {/* search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setQueried(input.trim());
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="instance id (e.g. a1b2c3d4-…)"
            spellCheck={false}
            className="flex-1 rounded-lg border border-border bg-card px-4 py-3 font-mono text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Looking up…" : "Look up"}
          </button>
        </form>

        {/* range selector */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {RANGES.map((r, i) => (
            <button
              key={r.label}
              onClick={() => setRangeIdx(i)}
              className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                rangeIdx === i
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {error ? (
          <p className="mt-8 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 font-mono text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {empty ? (
          <p className="mt-8 font-mono text-sm text-muted-foreground">
            No reports found for <span className="text-foreground">{queried}</span> in this range.
            Double-check the instance ID, or widen the range.
          </p>
        ) : null}

        {data && !error && !empty ? (
          <div className="mt-8 space-y-6">
            {/* summary */}
            <div className="flex flex-wrap gap-x-10 gap-y-3 font-mono text-sm">
              <Stat label="Instance" value={queried} mono />
              <Stat label="Connectors" value={count(connectors.length)} />
              <Stat label="Volume (range)" value={usdFull(totalVolume)} />
            </div>

            {/* chart */}
            <Panel title="Trade volume" meta={usdFull(totalVolume)}>
              {keys.length === 0 ? (
                <p className="font-mono text-sm text-muted-foreground">No volume in range.</p>
              ) : (
                <>
                  <Legend keys={keys} colorOf={colorOf} />
                  <StackedBars series={series} keys={keys} colorOf={colorOf} axisTick={axisTick} />
                </>
              )}
            </Panel>

            {/* by connector */}
            <Panel title="Volume by connector">
              <Table head={["Connector", "Volume", "Share"]} align={["left", "right", "right"]}>
                {connectors.map((c) => (
                  <tr
                    key={c.exchange}
                    className="border-t border-border transition-colors hover:bg-muted/50"
                  >
                    <td className="py-2 pr-3 text-foreground">
                      <span className="inline-flex items-center gap-2">
                        {c.exchange}
                        {isOfficial(c.exchange) ? <OfficialBadge name={c.exchange} /> : null}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-right text-muted-foreground">{usdFull(c.volume)}</td>
                    <td className="py-2 pl-3 text-right text-muted-foreground">
                      {c.share.toFixed(c.share >= 10 ? 0 : 1)}%
                    </td>
                  </tr>
                ))}
              </Table>
            </Panel>

            {/* reports */}
            <Panel
              title="Reports"
              meta={`${count(filteredReports.length)}${data.reports_truncated ? `+ (capped at ${count(data.reports_cap)})` : ""}`}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-2xl font-mono text-[11px] leading-relaxed text-muted-foreground">
                  Individual reports are retained for ~90 days, so this list covers at most the last
                  90 days however wide the range. Connector totals above span the full range.
                </p>
                <select
                  value={reportConnector}
                  onChange={(e) => {
                    setReportConnector(e.target.value);
                    setPage(0);
                  }}
                  className="rounded-md border border-border bg-card px-3 py-1.5 font-mono text-xs text-foreground outline-none focus:border-primary"
                >
                  <option value="">All connectors</option>
                  {connectors.map((c) => (
                    <option key={c.exchange} value={c.exchange}>
                      {c.exchange}
                    </option>
                  ))}
                </select>
              </div>

              {filteredReports.length === 0 ? (
                <p className="font-mono text-sm text-muted-foreground">
                  No individual reports in the retention window.
                </p>
              ) : (
                <>
                  <Table
                    head={["Timestamp", "Connector", "Version", "Volume"]}
                    align={["left", "left", "left", "right"]}
                  >
                    {pageRows.map((r, i) => (
                      <tr
                        key={`${r.received_at}-${r.exchange}-${i}`}
                        className="border-t border-border transition-colors hover:bg-muted/50"
                      >
                        <td className="whitespace-nowrap py-2 pr-3 text-muted-foreground">
                          {stamp(r.received_at)}
                        </td>
                        <td className="py-2 pr-3 text-foreground">{r.exchange}</td>
                        <td className="py-2 pr-3 text-muted-foreground">{r.version || "—"}</td>
                        <td className="py-2 pl-3 text-right text-muted-foreground">
                          {usdFull(r.volume_usdt)}
                        </td>
                      </tr>
                    ))}
                  </Table>

                  {pageCount > 1 ? (
                    <div className="mt-4 flex items-center justify-between font-mono text-xs text-muted-foreground">
                      <span>
                        {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filteredReports.length)} of{" "}
                        {count(filteredReports.length)}
                      </span>
                      <div className="flex items-center gap-2">
                        <PageBtn disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                          ← Prev
                        </PageBtn>
                        <span>
                          {page + 1} / {pageCount}
                        </span>
                        <PageBtn
                          disabled={page >= pageCount - 1}
                          onClick={() => setPage((p) => p + 1)}
                        >
                          Next →
                        </PageBtn>
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </Panel>
          </div>
        ) : null}
      </main>
    </>
  );
}

/** Instance lookup from reporting-v2 (dashboard/app/instance/page.tsx). */
export function InstanceLookup() {
  return (
    <Suspense fallback={null}>
      <InstanceView />
    </Suspense>
  );
}

function Stat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </div>
      <div className={`mt-1 text-foreground ${mono ? "break-all" : ""}`}>{value}</div>
    </div>
  );
}

function Panel({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
        {meta ? <span className="font-mono text-xs text-muted-foreground">{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

function Table({
  head,
  align,
  children,
}: {
  head: string[];
  align: ("left" | "right")[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse font-mono text-xs">
        <thead>
          <tr className="text-left font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {head.map((h, i) => (
              <th
                key={h}
                className={`py-2 font-bold ${i === 0 ? "pr-3" : "px-3"} ${align[i] === "right" ? "text-right" : ""}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function PageBtn({
  disabled,
  onClick,
  children,
}: {
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="rounded-md border border-border px-2.5 py-1 text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-foreground"
    >
      {children}
    </button>
  );
}
