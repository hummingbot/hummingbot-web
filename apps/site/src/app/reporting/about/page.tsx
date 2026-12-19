import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { ReportingNav } from "@/components/reporting/ReportingNav";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "About reporting · Hummingbot",
  description:
    "What data Hummingbot collects, how it is anonymized, and how to opt out.",
};

// Content mirrors https://hummingbot.org/reporting/
const METRICS: { metric: string; purpose: string; privacy: string }[] = [
  {
    metric: "Aggregated trade volume",
    purpose: "Track exchange usage",
    privacy: "Anonymized USD totals only",
  },
  {
    metric: "Exchange identifier",
    purpose: "Attribute volume to exchanges",
    privacy: "Hummingbot connector id",
  },
  {
    metric: "Hummingbot version",
    purpose: "Monitor version adoption",
    privacy: "Version numbers only",
  },
  {
    metric: "Instance information",
    purpose: "Monitor OS adoption",
    privacy: "General system specs",
  },
  {
    metric: "Anonymous instance ID",
    purpose: "Prevent double-counting",
    privacy: "Random UUID, not traceable",
  },
];

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-sm border border-border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
      {children}
    </code>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary underline-offset-4 hover:underline"
    >
      {children}
    </a>
  );
}

function Section({
  title,
  children,
  delay,
}: {
  title: string;
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <section className="reveal" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="mb-3 text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="space-y-4 text-base leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <ReportingNav />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 md:px-6">
        {/* ── hero ──────────────────────────────────────────────── */}
        <section className="relative py-12 md:py-16">
          <div className="hero-grid" />
          <div className="relative">
            <nav className="reveal flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
              <Link
                href="/reporting"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                Reporting
              </Link>
              <span className="text-muted-foreground/40">/</span>
              <span className="text-primary">About</span>
            </nav>
            <h1
              className="reveal mt-3 text-4xl font-bold tracking-tighter text-foreground md:text-5xl"
              style={{ animationDelay: "60ms" }}
            >
              About Reporting
            </h1>
            <p
              className="reveal mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: "120ms" }}
            >
              Hummingbot Foundation maintains this public, real-time dashboard to provide
              transparent insights into Hummingbot usage across all exchanges.
            </p>
          </div>
        </section>

        <div className="max-w-3xl space-y-12">
          <Section title="What data is collected" delay={160}>
            <p>
              Every running Hummingbot instance reports a small set of anonymized metrics
              roughly every 15 minutes. These reports contain aggregate figures only — the
              total USD value of filled orders since the previous report, the connector the
              volume occurred on, and basic version information. They never include order
              details, trade prices, strategy parameters, account balances, wallet
              addresses, or API keys.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse font-mono text-xs">
                <thead>
                  <tr className="text-left font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    <th className="py-2 pr-3 font-bold">Metric</th>
                    <th className="py-2 pr-3 font-bold">Purpose</th>
                    <th className="py-2 font-bold">Privacy level</th>
                  </tr>
                </thead>
                <tbody>
                  {METRICS.map((row) => (
                    <tr key={row.metric} className="border-t border-border">
                      <td className="py-2.5 pr-3 text-foreground">{row.metric}</td>
                      <td className="py-2.5 pr-3 text-muted-foreground">{row.purpose}</td>
                      <td className="py-2.5 text-muted-foreground">{row.privacy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Privacy" delay={210}>
            <p>
              The reporting pipeline is designed so that no personal information ever leaves
              the client. Instance identifiers are random hashes generated locally, with no
              link to a person, account, or machine. Individual reports are aggregated
              server-side before anything is displayed publicly, so the dashboard only ever
              shows totals across the network — never the activity of a single trader.
            </p>
            <p>
              The data is used exclusively for the metrics published on this site. It is
              never sold to third parties. Aggregate usage figures help the Foundation
              demonstrate ecosystem traction to exchange partners, which in turn sustains
              development of the open-source client.
            </p>
          </Section>

          <Section title="How collection works" delay={260}>
            <p>
              The client aggregates filled-order volume locally and transmits it over HTTPS
              to the Foundation&apos;s reporting endpoint. The server stores each report in a
              time-series database, applies anonymization and aggregation, and this
              dashboard reads from those aggregates in real time — the{" "}
              <Link
                href="/reporting"
                className="text-primary underline-offset-4 hover:underline"
              >
                live feed
              </Link>{" "}
              shows reports arriving within seconds of ingestion.
            </p>
            <p>
              The entire pipeline is open source and auditable, from the metrics collector
              in the <ExtLink href="https://github.com/hummingbot/hummingbot">Hummingbot client</ExtLink>{" "}
              to the <ExtLink href="https://github.com/hummingbot/reporting-v2">reporting service</ExtLink>{" "}
              behind this site.
            </p>
          </Section>

          <Section title="Opting out" delay={310}>
            <p>
              Reporting is enabled by default but entirely optional. To disable it, run{" "}
              <Code>config anonymized_metrics_mode</Code> in the Hummingbot client and set
              the value to <Code>anonymized_metrics_disabled</Code>. Nothing else about the
              client&apos;s behavior changes.
            </p>
            <p>
              Most users keep reporting enabled: it preserves complete trader anonymity
              while contributing to the public usage metrics that support exchange
              partnerships, integrations, and continued development of the project.
            </p>
          </Section>
        </div>

      </main>

      <SiteFooter />
    </>
  );
}
