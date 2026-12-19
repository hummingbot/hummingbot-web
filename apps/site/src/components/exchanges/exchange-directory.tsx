"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@hummingbot/ui";
import {
  type Exchange,
  type MarketType,
  MARKET_TYPES,
  exchangeDocsUrl,
} from "@/lib/exchanges";

/** Colored dot per market type — neutral badge text keeps contrast safe in both themes. */
const TYPE_DOT: Record<MarketType, string> = {
  "CLOB Spot": "bg-primary",
  "CLOB Perp": "bg-indigo-400",
  "AMM DEX": "bg-fuchsia-400",
  "CLMM DEX": "bg-amber-400",
};

export function ExchangeDirectory({ exchanges }: { exchanges: Exchange[] }) {
  const [filter, setFilter] = useState<MarketType | "All">("All");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exchanges.filter(
      (e) =>
        (filter === "All" || e.types.includes(filter)) &&
        (!q || e.name.toLowerCase().includes(q)),
    );
  }, [exchanges, filter, query]);

  return (
    <div>
      {/* controls: type chips + search */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by market type">
          {(["All", ...MARKET_TYPES] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={filter === t}
              onClick={() => setFilter(t)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filter === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-ink-800 text-ink-400 hover:border-ink-700 hover:text-foreground",
              )}
            >
              {t !== "All" && (
                <span
                  className={cn("size-1.5 shrink-0 rounded-full", TYPE_DOT[t as MarketType])}
                  aria-hidden="true"
                />
              )}
              {t}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exchanges…"
            aria-label="Search exchanges"
            className="w-full rounded-lg border border-ink-800 bg-card py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-ink-500 focus-visible:border-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <p className="mb-4 text-sm text-ink-500">
        {shown.length} {shown.length === 1 ? "exchange" : "exchanges"}
      </p>

      {/* A compact index: one line per exchange, its market types as dots
          (the filter chips above double as the legend). */}
      <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((e) => (
          <li key={e.slug}>
            <a
              href={exchangeDocsUrl(e)}
              target="_blank"
              rel="noreferrer"
              className="group flex h-11 items-center justify-between gap-3 border-b border-ink-800 text-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="truncate font-medium text-foreground group-hover:text-primary">{e.name}</span>
              <span className="flex shrink-0 items-center gap-1.5" title={e.types.join(", ")}>
                {e.types.map((t) => (
                  <span key={t} className={cn("size-2 rounded-full", TYPE_DOT[t])} aria-hidden="true" />
                ))}
                <span className="sr-only">{e.types.join(", ")}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      {shown.length === 0 && (
        <p className="rounded-xl border border-dashed border-ink-800 py-12 text-center text-ink-500">
          No exchanges match your filter.
        </p>
      )}
    </div>
  );
}
