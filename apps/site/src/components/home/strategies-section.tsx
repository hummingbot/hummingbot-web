import { ArrowRight, ArrowUpRight } from "lucide-react";
import { urls } from "@/config/site";
import { getStrategiesBySlug } from "@/lib/strategy-library";

function StrategyShape({ kind }: { kind: "grid" | "mm" | "hedge" }) {
  if (kind === "grid") {
    return (
      <svg viewBox="0 0 28 20" className="h-5 w-7 shrink-0" aria-hidden="true">
        <line x1="2" y1="4" x2="26" y2="4" stroke="var(--color-bear)" strokeWidth="1.5" strokeOpacity="0.8" />
        <line x1="2" y1="10" x2="26" y2="10" stroke="hsl(var(--primary))" strokeWidth="1.5" />
        <line x1="2" y1="16" x2="26" y2="16" stroke="var(--color-bull)" strokeWidth="1.5" strokeOpacity="0.8" />
      </svg>
    );
  }
  if (kind === "mm") {
    return (
      <svg viewBox="0 0 28 20" className="h-5 w-7 shrink-0" aria-hidden="true">
        <rect x="2" y="10" width="5" height="8" rx="1" fill="var(--color-bull)" fillOpacity="0.55" />
        <rect x="8" y="5" width="4" height="13" rx="1" fill="var(--color-bull)" />
        <rect x="16" y="5" width="4" height="13" rx="1" fill="var(--color-bear)" />
        <rect x="21" y="10" width="5" height="8" rx="1" fill="var(--color-bear)" fillOpacity="0.55" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 20" className="h-5 w-7 shrink-0" aria-hidden="true">
      <path d="M 2 15 Q 14 2, 26 15" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="2" y1="15" x2="26" y2="15" stroke="hsl(var(--border))" strokeWidth="1.2" />
    </svg>
  );
}

const PICKS: { slug: string; earns: string; venue: string; shape: "grid" | "mm" | "hedge"; title?: string }[] = [
  { slug: "churn", earns: "Volume · zero directional risk", venue: "Binance", shape: "grid" },
  {
    slug: "midas-market-maker-w-adverse-selection-detection-dynamic-hedging-position-sizing-self-correcting-logic",
    earns: "Spread & funding · delta-neutral",
    venue: "Bitget",
    shape: "mm",
    title: "MIDAS Market Maker",
  },
  { slug: "theta-covered-call-hedge-desk", earns: "Funding · perp-hedged", venue: "Derive", shape: "hedge" },
];

export async function StrategiesSection() {
  const strategies = await getStrategiesBySlug(PICKS.map((p) => p.slug));

  return (
    <section id="strategies" className="w-full scroll-mt-16 border-b border-border/60 bg-background py-14 md:py-18">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              Strategy Library
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
              Ready-to-run controllers.
            </h2>
          </div>
          <a
            href={urls.strategyLibrary}
            target="_blank"
            rel="noreferrer"
            data-cta="home-strategy-library"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary hover:opacity-80"
          >
            All strategies <ArrowRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        {strategies.length > 0 && (
          <div className="mt-7 overflow-x-auto rounded-xl border border-border/70 bg-card/30">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border/70 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  <th className="px-5 py-3">Strategy</th>
                  <th className="px-5 py-3">Profile</th>
                  <th className="px-5 py-3">Venue</th>
                  <th className="px-5 py-3">Access</th>
                  <th className="px-5 py-3 text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-sm">
                {strategies.map((s) => {
                  const pick = PICKS.find((p) => p.slug === s.slug);
                  return (
                    <tr key={s.slug} className="group transition-colors hover:bg-card/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <StrategyShape kind={pick?.shape ?? "mm"} />
                          <span className="font-semibold text-foreground">{pick?.title ?? s.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {pick?.earns ?? "Validated V2 controller"}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-foreground">
                        {pick?.venue ?? "Multi"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded border border-border/70 px-2 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">
                          {s.free ? "Free" : "Members"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:opacity-80"
                        >
                          Inspect <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
