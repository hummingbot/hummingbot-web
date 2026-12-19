import type { Metadata } from "next";
import { Suspense } from "react";
import nextDynamic from "next/dynamic";
import RecentUpdates from "@/components/reporting/RecentUpdates";
import { SiteFooter } from "@/components/layout/site-footer";
import { ReportingNav } from "@/components/reporting/ReportingNav";
import { SiteHeader } from "@/components/layout/site-header";
import { usd, count, monthYear } from "@/lib/reporting/format";
import { getSummary, getByExchange, getByVersion, getHourly } from "@/lib/reporting/api";
import { pack, packHours } from "@/lib/reporting/pack";

// Charts are below the fold; loading their chunk async keeps initial JS lean.
const Dashboard = nextDynamic(() => import("@/components/reporting/Dashboard"));

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Reporting · Hummingbot",
  description: "Aggregated trade volume (USDT) reported by Hummingbot trading instances worldwide, by connector and version.",
  alternates: { types: { "text/markdown": "/reporting.md" } },
};

function Stat({
  label,
  value,
  sub,
  delay,
}: {
  label: string;
  value: string;
  sub?: string;
  delay: number;
}) {
  return (
    <div
      className="reveal rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/40"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</div>
      {sub ? <div className="mt-1 text-xs text-muted-foreground">{sub}</div> : null}
    </div>
  );
}

export default async function Page() {
  // Hourly is non-fatal: until the box ships the hourly endpoints, the 1D
  // range shows an explicit "hourly feed unavailable" state instead of
  // taking down the whole page.
  const [summary, byExchange, byVersion, hourly] = await Promise.all([
    getSummary(),
    getByExchange(),
    getByVersion(),
    getHourly().catch((err) => {
      console.error("hourly feed unavailable:", err);
      return null;
    }),
  ]);

  // Multi-MB long-format feeds stay server-side; the page ships a compact
  // columnar pack (top series + exact "others" rollups + totals).
  const packed = pack(byExchange, byVersion);
  const hourlyPacked = hourly ? packHours(hourly.byExchange, hourly.byVersion) : null;
  const earliest = packed.dates[0] ?? null;
  const trackedExchanges = packed.totals.length;

  return (
    <>
      <SiteHeader />
      <ReportingNav />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 md:px-6">
        {/* ── hero ──────────────────────────────────────────────── */}
        <section className="relative py-12 md:py-16">
          <div className="hero-grid" />
          <div className="relative">
            <div className="eyebrow reveal">Total trade volume · since 2025</div>
            <h1
              className="reveal mt-3 text-5xl font-bold tracking-tighter text-foreground md:text-7xl"
              style={{ animationDelay: "60ms" }}
            >
              {usd(summary.volume_all_time)}
            </h1>
            <p
              className="reveal mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: "120ms" }}
            >
              Aggregated trade volume reported by{" "}
              <span className="font-medium text-foreground">
                {count(summary.total_instances)}
              </span>{" "}
              Hummingbot instances across{" "}
              <span className="font-medium text-foreground">{count(trackedExchanges)}</span>{" "}
              connectors — tracked since {monthYear(earliest)}.
            </p>
          </div>
        </section>

        {/* ── KPI stat cards ────────────────────────────────────── */}
        <section className="mb-8 grid gap-4 md:grid-cols-3">
          <Stat label="24H volume" value={usd(summary.volume_24h)} delay={160} />
          <Stat label="24H instances" value={count(summary.active_instances)} delay={210} />
          <Stat label="24H connectors" value={count(summary.exchange_count)} delay={260} />
        </section>

        <RecentUpdates />

        {/* Suspense: Dashboard reads useSearchParams, which bails out of
            static rendering without a boundary. */}
        <Suspense>
          <Dashboard packed={packed} hourly={hourlyPacked} />
        </Suspense>

      </main>

      <SiteFooter />
    </>
  );
}
