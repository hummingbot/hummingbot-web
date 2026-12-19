import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { ReportingNav } from "@/components/reporting/ReportingNav";
import { SiteHeader } from "@/components/layout/site-header";
import SnapshotCharts, { type Slice } from "@/components/reporting/SnapshotCharts";
import { getRecentMinuteServer, type RecentSnapshot } from "@/lib/reporting/api";
import { usdFull, usdMasked, count, longDate } from "@/lib/reporting/format";
import { isProduction, isOfficial } from "@/lib/reporting/exchanges";
import OfficialBadge from "@/components/reporting/OfficialBadge";

const MINUTE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const TOP_BARS = 10; // bars per breakdown chart; the tail rolls into "other"

function shiftMinute(minute: string, by: number): string {
  const d = new Date(`${minute}:00Z`);
  d.setUTCMinutes(d.getUTCMinutes() + by);
  return d.toISOString().slice(0, 16);
}

/** Reports → per-key totals, sorted desc, tail rolled into "other". */
function aggregate(reports: RecentSnapshot[], key: (r: RecentSnapshot) => string): Slice[] {
  const sums = new Map<string, number>();
  for (const r of reports) {
    sums.set(key(r), (sums.get(key(r)) ?? 0) + r.volume_usdt);
  }
  const sorted = Array.from(sums, ([name, volume]) => ({ name, volume })).sort(
    (a, b) => b.volume - a.volume,
  );
  if (sorted.length <= TOP_BARS) return sorted;
  const head = sorted.slice(0, TOP_BARS);
  const tail = sorted.slice(TOP_BARS).reduce((a, x) => a + x.volume, 0);
  return [...head, { name: "other", volume: tail }];
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/40">
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</div>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ minute: string }> }) {
  const minute = decodeURIComponent((await params).minute);
  return { title: `Snapshot ${minute} UTC` };
}

export default async function SnapshotPage({ params }: { params: Promise<{ minute: string }> }) {
  const minute = decodeURIComponent((await params).minute);
  const valid = MINUTE_RE.test(minute);

  // Server-side fetch: the page arrives fully rendered, and closed minutes
  // (immutable) cache hard so revisits and prev/next hops are instant.
  let reports: RecentSnapshot[] | null = null;
  let failed = false;
  if (valid) {
    // eslint-disable-next-line react-hooks/purity -- as in reporting-v2: a minute is closed once it's past
    const closed = new Date(`${minute}:00Z`).getTime() + 60_000 <= Date.now();
    try {
      const raw = await getRecentMinuteServer(`${minute}:00+00:00`, closed);
      reports = raw.filter((r) => isProduction(r.exchange));
    } catch (err) {
      console.error("snapshot fetch failed:", err);
      failed = true;
    }
  }

  const stats = reports
    ? {
        volume: reports.reduce((a, r) => a + r.volume_usdt, 0),
        connectors: new Set(reports.map((r) => r.exchange)).size,
        instances: new Set(reports.map((r) => r.instance_id)).size,
      }
    : null;
  const byConnector = reports ? aggregate(reports, (r) => r.exchange) : null;
  const byVersion = reports ? aggregate(reports, (r) => r.version) : null;

  return (
    <>
      <SiteHeader />
      <ReportingNav />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 md:px-6">
        {!valid ? (
          <section className="py-16">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Invalid snapshot timestamp
            </h1>
            <p className="mt-3 font-mono text-sm text-muted-foreground">
              expected /snapshot/YYYY-MM-DDTHH:MM — got “{minute}”
            </p>
          </section>
        ) : (
          <>
            {/* ── header ──────────────────────────────────────── */}
            <section className="flex flex-wrap items-end justify-between gap-4 py-10">
              <div>
                <nav className="reveal flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                  <Link
                    href="/reporting"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Reporting
                  </Link>
                  <span className="text-muted-foreground/40">/</span>
                  <span className="text-primary">Snapshot</span>
                </nav>
                <h1
                  className="reveal mt-3 text-3xl font-bold tracking-tighter text-foreground md:text-5xl"
                  style={{ animationDelay: "60ms" }}
                >
                  {longDate(minute.slice(0, 10))} · {minute.slice(11, 16)} UTC
                </h1>
              </div>
              <div className="reveal flex gap-2" style={{ animationDelay: "120ms" }}>
                {[
                  [shiftMinute(minute, -1), <ChevronLeft key="p" className="h-5 w-5" />, "previous minute"],
                  [shiftMinute(minute, 1), <ChevronRight key="n" className="h-5 w-5" />, "next minute"],
                ].map(([href, icon, title]) => (
                  <Link
                    key={title as string}
                    title={title as string}
                    href={`/reporting/snapshot/${encodeURIComponent(href as string)}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {icon}
                  </Link>
                ))}
              </div>
            </section>

            {failed || reports === null || stats === null ? (
              <p className="py-12 text-center font-mono text-xs text-muted-foreground">
                couldn’t load this snapshot
              </p>
            ) : (
              <>
                {/* ── metric cards ────────────────────────────── */}
                <section className="mb-8 grid gap-4 md:grid-cols-3">
                  <Card label="Volume" value={usdFull(stats.volume)} />
                  <Card label="Instances" value={count(stats.instances)} />
                  <Card label="Connectors" value={count(stats.connectors)} />
                </section>

                <SnapshotCharts
                  byConnector={byConnector!}
                  byVersion={byVersion!}
                  total={stats.volume}
                />

                {/* ── reports table ───────────────────────────── */}
                {reports.length > 0 ? (
                  <section className="reveal rounded-lg border border-border bg-card p-6">
                    <div className="mb-4 flex items-baseline justify-between gap-3">
                      <h2 className="text-lg font-semibold tracking-tight text-foreground">
                        Reports
                      </h2>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {count(reports.length)} in this snapshot
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse font-mono text-xs">
                        <thead>
                          <tr className="text-left font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                            <th className="py-2 pr-3 font-bold">Received</th>
                            <th className="py-2 pr-3 font-bold">Instance</th>
                            <th className="py-2 pr-3 font-bold">Connector</th>
                            <th className="py-2 pr-3 font-bold">Version</th>
                            <th className="py-2 text-right font-bold">Volume</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reports.map((r) => (
                            <tr
                              key={`${r.instance_id}-${r.received_at}`}
                              className="border-t border-border transition-colors hover:bg-muted/50"
                            >
                              <td className="py-2 pr-3 text-muted-foreground">
                                {r.received_at.slice(11, 19)}
                              </td>
                              <td className="py-2 pr-3 text-muted-foreground">
                                {r.instance_id.slice(0, 4)}…
                              </td>
                              <td className="py-2 pr-3 text-foreground">
                                <span className="inline-flex items-center gap-2">
                                  {r.exchange}
                                  {isOfficial(r.exchange) ? <OfficialBadge name={r.exchange} /> : null}
                                </span>
                              </td>
                              <td className="py-2 pr-3">
                                <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-px text-[10px] text-primary">
                                  {r.version}
                                </span>
                              </td>
                              <td className="py-2 text-right text-foreground">
                                {usdMasked(r.volume_usdt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ) : (
                  <p className="py-12 text-center font-mono text-xs text-muted-foreground">
                    no reports in this minute
                  </p>
                )}
              </>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
