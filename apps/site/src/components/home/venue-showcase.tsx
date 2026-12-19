"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@hummingbot/ui";
import {
  EXCHANGES,
  MARKET_TYPES,
  exchangeDocsUrl,
  type MarketType,
} from "@/lib/exchanges";
import { urls } from "@/config/site";

type Filter = "All" | MarketType;

export function VenueShowcase() {
  const [filter, setFilter] = useState<Filter>("All");

  const filtered =
    filter === "All"
      ? EXCHANGES
      : EXCHANGES.filter((e) => e.types.includes(filter));

  const counts: Record<Filter, number> = {
    All: EXCHANGES.length,
    "CLOB Spot": EXCHANGES.filter((e) => e.types.includes("CLOB Spot")).length,
    "CLOB Perp": EXCHANGES.filter((e) => e.types.includes("CLOB Perp")).length,
    "AMM DEX": EXCHANGES.filter((e) => e.types.includes("AMM DEX")).length,
    "CLMM DEX": EXCHANGES.filter((e) => e.types.includes("CLMM DEX")).length,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
            Venues · {EXCHANGES.length} Documented
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
            One interface across CEX &amp; DEX.
          </h2>
        </div>

        <div role="tablist" aria-label="Filter venues" className="flex flex-wrap items-center gap-1.5">
          {(["All", ...MARKET_TYPES] as Filter[]).map((tab) => {
            const selected = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(tab)}
                className={cn(
                  "rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "border border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {tab} <span className="opacity-70">{counts[tab]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {filtered.map((ex) => (
          <a
            key={ex.slug}
            href={exchangeDocsUrl(ex)}
            className="group inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/30 px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            <span>{ex.name}</span>
            <ArrowUpRight className="size-3 opacity-40 transition-opacity group-hover:opacity-100" aria-hidden="true" />
          </a>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-6 font-mono text-xs">
        <Link href={urls.exchanges} className="inline-flex items-center gap-1 text-primary hover:opacity-80">
          All exchanges <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
        <Link
          href="/exchanges#add-your-exchange"
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          Add your exchange <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
