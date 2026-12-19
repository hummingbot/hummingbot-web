import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { backers, exchanges } from "@hummingbot/brand";
import { docsPages } from "@/config/site";
import { getHomeTelemetry } from "@/lib/home-telemetry";
import { usd } from "@/lib/reporting/format";
import { InstallTabs } from "./install-tabs";
import { LogoMarquee } from "./logo-marquee";
import { OrderBookPreview } from "./order-book-preview";

export async function ValidationSection() {
  const { reported, liveSummary, exchangeCount, connectorPairs, categories } =
    await getHomeTelemetry();

  return (
    <section
      id="validation"
      className="w-full scroll-mt-16 border-b border-border/60 bg-background py-14 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Single sleek full-width dark Terminal Centerpiece */}
        <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card/35">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
          />

          <div className="grid lg:grid-cols-12 lg:divide-x lg:divide-border/70">
            {/* Left/Main pane: Live Interactive Order Book Simulator */}
            <div className="lg:col-span-7">
              <OrderBookPreview />
            </div>

            {/* Right pane: Volume Sparkline + Network Coverage + 1-Click CLI */}
            <div className="flex flex-col divide-y divide-border/70 border-t border-border/70 lg:col-span-5 lg:border-t-0">
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                      Telemetry
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-primary">
                      <span className="live-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
                      {liveSummary ? `24h · ${usd(liveSummary.volume_24h)}` : `${reported.volume} cumulative`}
                    </span>
                  </div>

                  {/* SVG Cumulative Volume Growth Sparkline */}
                  <div className="mt-3 overflow-hidden rounded-lg border border-border/60 bg-background/50 px-3 pt-2.5 pb-1.5">
                    <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                      <span>Jan 2025</span>
                      <span className="font-semibold text-foreground">{reported.volume}</span>
                    </div>
                    <svg
                      viewBox="0 0 320 44"
                      className="h-10 w-full"
                      role="img"
                      aria-label="Cumulative reported volume growth trend"
                    >
                      <defs>
                        <linearGradient id="hb-spark-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 0 40 L 28 37 L 64 35 L 98 31 L 136 27 L 172 22 L 212 17 L 254 11 L 290 7 L 320 3 L 320 44 L 0 44 Z"
                        fill="url(#hb-spark-fill)"
                      />
                      <path
                        d="M 0 40 L 28 37 L 64 35 L 98 31 L 136 27 L 172 22 L 212 17 L 254 11 L 290 7 L 320 3"
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="320" cy="3" r="3" fill="hsl(var(--primary))" />
                    </svg>
                  </div>

                  {/* Proportional Market-Type Bars */}
                  <div className="mt-4 flex flex-col gap-2.5">
                    {categories.map((cat, idx) => (
                      <div key={cat.type} className="grid grid-cols-[80px_1fr_auto] items-center gap-3">
                        <span className="font-mono text-[11px] text-foreground">{cat.type}</span>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                          <div
                            className={idx < 2 ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-bull"}
                            style={{ width: `${cat.pct}%` }}
                          />
                        </div>
                        <span className="w-7 text-right font-mono text-xs font-semibold tabular-nums text-foreground">
                          {cat.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {connectorPairs} connectors · {exchangeCount} venues
                  </span>
                  <Link
                    href={reported.source}
                    data-cta="terminal-reporting"
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:opacity-80"
                  >
                    Dashboard
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Bottom half: 1-Click CLI */}
              <InstallTabs
                tabs={[
                  {
                    id: "hbot",
                    label: "hbot CLI",
                    command:
                      "git clone https://github.com/hummingbot/hummingbot.git\ncd hummingbot && make setup && make deploy",
                    guide: { label: "CLI docs", href: docsPages.hbotCli },
                  },
                  {
                    id: "condor",
                    label: "Condor",
                    command: "curl -fsSL https://hummingbot.org/install-condor.sh | bash",
                    guide: { label: "Condor docs", href: docsPages.condorQuickstart },
                  },
                  {
                    id: "api",
                    label: "API",
                    command:
                      "git clone https://github.com/hummingbot/hummingbot-api.git\ncd hummingbot-api && docker compose up -d",
                    guide: { label: "API docs", href: docsPages.hummingbotApi },
                  },
                ]}
              />
            </div>
          </div>
        </div>

        <LogoMarquee sponsors={exchanges} backers={backers} />
      </div>
    </section>
  );
}
