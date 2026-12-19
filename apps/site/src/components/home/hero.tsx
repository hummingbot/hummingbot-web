import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { primaryCta, urls } from "@/config/site";
import { formatStars } from "@/lib/github";
import { getHomeTelemetry } from "@/lib/home-telemetry";
import { HeroEngineVisual } from "./hero-engine-visual";

export async function Hero() {
  const telemetry = await getHomeTelemetry();
  const starsLabel = telemetry.github.stars ? `${formatStars(telemetry.github.stars)}+` : "21.8k+";

  const METRICS = [
    { value: telemetry.reported.volume, label: "Reported Volume", href: telemetry.reported.source },
    { value: telemetry.reported.instances, label: "Bot Instances", href: telemetry.reported.source },
    { value: telemetry.reported.connectors, label: "Active Connectors", href: urls.exchanges },
    { value: starsLabel, label: "GitHub Stars", href: urls.github, external: true },
  ];

  return (
    <section
      id="install"
      className="relative w-full scroll-mt-16 overflow-hidden border-b border-border/60 bg-background"
    >
      {/* Subtle atmospheric teal radial glow + grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 72% 20%, hsl(var(--primary) / 0.13) 0%, transparent 72%)",
        }}
      />
      <div className="hero-grid-subtle opacity-55" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-10 md:px-6 lg:pb-14 lg:pt-16">
        {/* Split Visual-First Hero (fits cleanly in one desktop viewport) */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left: Ultra-crisp headline + 10-word line + 2 CTAs */}
          <div className="min-w-0 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/40 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              <span className="live-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span>Open Source · Apache 2.0 · {telemetry.exchangeCount}+ Venues</span>
            </div>

            <h1 className="mt-6 text-balance text-5xl font-bold leading-[0.96] tracking-[-0.05em] sm:text-6xl xl:text-[4.25rem]">
              <span className="text-editorial-gradient block">Automate market making</span>
              <span className="text-primary block">on any exchange.</span>
            </h1>

            <p className="mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
              Self-hosted bots for CEX &amp; DEX liquidity. Keep your keys.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={primaryCta.href}
                data-cta="hero-deploy"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_hsl(var(--primary)/0.32)] transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Deploy a Bot
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={telemetry.reported.source}
                data-cta="hero-telemetry"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border/80 bg-card/40 px-6 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="live-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Live Telemetry
              </Link>
            </div>
          </div>

          {/* Right: Visual Centerpiece — Live Depth Curve + Animated Venue Bus */}
          <div className="min-w-0 lg:col-span-6">
            <HeroEngineVisual />
          </div>
        </div>

        {/* Bottom of Hero Viewport: 4-column hairline metrics strip */}
        <dl className="mt-12 grid grid-cols-2 border-y border-border/70 md:grid-cols-4">
          {METRICS.map((m, idx) => {
            const inner = (
              <div className="group flex flex-col items-center justify-center gap-1 px-4 py-5 transition-colors hover:bg-card/30">
                <dd className="font-mono text-2xl font-bold tabular-nums tracking-[-0.04em] text-foreground sm:text-3xl">
                  {m.value}
                </dd>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors group-hover:text-primary">
                  {m.label}
                </dt>
              </div>
            );
            const borderClass =
              idx === 0
                ? ""
                : idx === 1
                  ? "border-l border-border/70"
                  : idx === 2
                    ? "border-t border-border/70 md:border-l md:border-t-0"
                    : "border-l border-t border-border/70 md:border-t-0";
            return m.external ? (
              <a key={m.label} href={m.href} target="_blank" rel="noreferrer" className={borderClass}>
                {inner}
              </a>
            ) : (
              <Link key={m.label} href={m.href} className={borderClass}>
                {inner}
              </Link>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
