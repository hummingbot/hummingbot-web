import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { docsPages, urls } from "@/config/site";

function PersonaGlyph({ kind }: { kind: "spread" | "bridge" | "hub" | "yield" }) {
  if (kind === "spread") {
    return (
      <svg viewBox="0 0 64 28" className="h-7 w-16" aria-hidden="true">
        <rect x="2" y="14" width="12" height="10" rx="2" fill="var(--color-bull)" fillOpacity="0.6" />
        <rect x="16" y="8" width="10" height="16" rx="2" fill="var(--color-bull)" />
        <line x1="32" y1="2" x2="32" y2="26" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeDasharray="2 2" />
        <rect x="38" y="8" width="10" height="16" rx="2" fill="var(--color-bear)" />
        <rect x="50" y="14" width="12" height="10" rx="2" fill="var(--color-bear)" fillOpacity="0.6" />
      </svg>
    );
  }
  if (kind === "bridge") {
    return (
      <svg viewBox="0 0 64 28" className="h-7 w-16" aria-hidden="true">
        <rect x="2" y="6" width="16" height="16" rx="4" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <rect x="46" y="6" width="16" height="16" rx="4" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <path d="M 18 11 L 46 11" stroke="hsl(var(--primary))" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 46 17 L 18 17" stroke="var(--color-bull)" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="10" cy="14" r="2.5" fill="hsl(var(--primary))" />
        <circle cx="54" cy="14" r="2.5" fill="var(--color-bull)" />
      </svg>
    );
  }
  if (kind === "hub") {
    return (
      <svg viewBox="0 0 64 28" className="h-7 w-16" aria-hidden="true">
        <line x1="12" y1="14" x2="32" y2="14" stroke="hsl(var(--primary))" strokeWidth="1.5" />
        <line x1="32" y1="14" x2="52" y2="6" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <line x1="32" y1="14" x2="52" y2="14" stroke="hsl(var(--primary))" strokeWidth="1.5" />
        <line x1="32" y1="14" x2="52" y2="22" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <circle cx="12" cy="14" r="4" fill="hsl(var(--primary))" />
        <circle cx="32" cy="14" r="4" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.8" />
        <circle cx="52" cy="6" r="2.5" fill="hsl(var(--muted-foreground))" />
        <circle cx="52" cy="14" r="2.5" fill="hsl(var(--primary))" />
        <circle cx="52" cy="22" r="2.5" fill="hsl(var(--muted-foreground))" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 28" className="h-7 w-16" aria-hidden="true">
      <path d="M 4 22 L 20 14 L 34 18 L 58 6" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 4 6 L 20 14 L 34 10 L 58 22" fill="none" stroke="var(--color-bull)" strokeWidth="1.4" strokeDasharray="3 3" strokeLinecap="round" />
      <circle cx="58" cy="6" r="2.5" fill="hsl(var(--primary))" />
    </svg>
  );
}

const PERSONAS = [
  {
    role: "Token Issuers",
    line: "Tight spreads from your own treasury.",
    tags: ["Pure MM", "Inventory"],
    cta: "Pure MM",
    href: docsPages.pureMarketMaking,
    external: false,
    glyph: "spread" as const,
  },
  {
    role: "Market Makers",
    line: "Custom controllers & multi-bot REST fleets.",
    tags: ["XEMM", "Avellaneda"],
    cta: "REST API",
    href: docsPages.hummingbotApi,
    external: false,
    glyph: "bridge" as const,
  },
  {
    role: "Exchanges & DeFi",
    line: "Connect your venue to 132K+ bots.",
    tags: ["Connector", "Gateway"],
    cta: "Add venue",
    href: "/exchanges#add-your-exchange",
    external: false,
    glyph: "hub" as const,
  },
  {
    role: "Yield & Arb",
    line: "Delta-neutral funding, basis & LP fees.",
    tags: ["Funding Arb", "CLMM LP"],
    cta: "Strategies",
    href: urls.strategyLibrary,
    external: true,
    glyph: "yield" as const,
  },
];

export function PersonasSection() {
  return (
    <section
      id="who-runs-hummingbot"
      className="w-full scroll-mt-16 border-b border-border/60 bg-background py-14 md:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
          Built For
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
          Every liquidity desk.
        </h2>

        <div className="mt-8 grid border-y border-border/70 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-border/70">
          {PERSONAS.map((p) => (
            <article
              key={p.role}
              className="flex flex-col justify-between gap-4 border-b border-border/60 p-5 last:border-b-0 sm:odd:border-r lg:border-b-0 lg:odd:border-r-0"
            >
              <div>
                <PersonaGlyph kind={p.glyph} />
                <h3 className="mt-4 text-base font-bold tracking-tight text-foreground">{p.role}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{p.line}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <div className="flex flex-wrap gap-1">
                  {p.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-border/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                {p.external ? (
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-primary hover:opacity-80"
                  >
                    {p.cta} <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={p.href}
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-primary hover:opacity-80"
                  >
                    {p.cta} <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
