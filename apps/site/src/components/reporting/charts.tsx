"use client";

// Shared stacked-bar chart primitives, used by the home Dashboard, the
// per-minute snapshot view, and the per-instance lookup page so every surface
// speaks the same chart language (colors, tooltip, outage shading).

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SearchX } from "lucide-react";
import { usd, usdFull, longDate, longHour } from "@/lib/reporting/format";

// One palette for every reporting chart: eight categorical slots
// (--chart-1…8 in globals.css, a light and a dark step of each, validated for
// colorblind separation and contrast on both surfaces), gray for "other".
// Slot 1 is Hummingbot teal. Series take slots in order, never brand colors.
export const SERIES_COLORS = Array.from({ length: 8 }, (_, i) => `var(--chart-${i + 1})`);
/** A single series (the live feed) and hover cursors use slot 1. */
export const ACCENT = SERIES_COLORS[0];

export const GRID_STROKE = "hsl(var(--border))"; // adapts to light/dark theme
export const GAP_FILL = "hsl(var(--muted-foreground))"; // soft gray in both themes
export const OTHER_KEY = "other";
export const OTHER_COLOR = "var(--chart-other)"; // gray: recedes behind the named series

export type Row = Record<string, number | string | null>;
// x1/x2 span the padded axis slots; start/end are the real paused dates.
export type GapBlock = { x1: string; x2: string; start: string; end: string };
export type Series = { rows: Row[]; blocks: GapBlock[] };

/**
 * Colors for one chart's series. A connector in `pinned` keeps its slot in
 * every chart (so it reads the same across charts and ranges); the rest take
 * the free slots in order. "other" is always gray.
 */
export function seriesColors(keys: string[], pinned: string[] = []) {
  const slot = new Map<string, number>();
  keys.forEach((k) => {
    const p = pinned.indexOf(k);
    if (p >= 0 && p < SERIES_COLORS.length) slot.set(k, p);
  });
  const taken = new Set(slot.values());
  let next = 0;
  keys.forEach((k) => {
    if (k === OTHER_KEY || slot.has(k)) return;
    while (taken.has(next % SERIES_COLORS.length) && taken.size < SERIES_COLORS.length) next++;
    slot.set(k, next % SERIES_COLORS.length);
    taken.add(next % SERIES_COLORS.length);
    next++;
  });
  return (key: string, i: number): string =>
    key === OTHER_KEY ? OTHER_COLOR : SERIES_COLORS[slot.get(key) ?? i % SERIES_COLORS.length];
}

export function Legend({
  keys,
  colorOf,
}: {
  keys: string[];
  colorOf: (k: string, i: number) => string;
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1.5">
      {keys.map((k, i) => (
        <span
          key={k}
          className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground"
        >
          <span className="h-2 w-2 rounded-[2px]" style={{ background: colorOf(k, i) }} />
          {k}
        </span>
      ))}
    </div>
  );
}

/** The hero chart: one bar per interval, segmented by connector, so bar
 *  height is the interval's total volume. Carries the outage shading. */
export function StackedBars({
  series,
  keys,
  colorOf,
  axisTick,
  ticks,
  emptyLabel = "No data in range",
}: {
  series: Series;
  keys: string[];
  colorOf: (k: string, i: number) => string;
  axisTick: (d: string) => string;
  ticks?: string[];
  emptyLabel?: string;
}) {
  if (series.rows.length === 0) return <Empty label={emptyLabel} />;
  return (
    <ResponsiveContainer width="100%" height={290}>
      <BarChart data={series.rows} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="2 4" stroke={GRID_STROKE} vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={axisTick}
          ticks={ticks}
          stroke={GRID_STROKE}
          tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
          minTickGap={44}
          tickLine={false}
        />
        <YAxis
          tickFormatter={usd}
          stroke={GRID_STROKE}
          tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
          width={56}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          content={<ChartTooltip blocks={series.blocks} />}
          cursor={{ fill: ACCENT, fillOpacity: 0.08 }}
          filterNull={false}
        />
        {series.blocks.map((b) => (
          <ReferenceArea
            key={b.x1}
            x1={b.x1}
            x2={b.x2}
            ifOverflow="visible"
            fill={GAP_FILL}
            fillOpacity={0.12}
            strokeOpacity={0}
          />
        ))}
        {keys.map((k, i) => (
          <Bar key={k} dataKey={k} stackId="1" fill={colorOf(k, i)} fillOpacity={0.85} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Empty({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <SearchX className="h-6 w-6 text-muted-foreground" />
      </span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

interface TooltipProps {
  active?: boolean;
  payload?: { name?: string; dataKey?: string; value?: number; color?: string }[];
  label?: string;
  blocks?: GapBlock[];
}

export function ChartTooltip({ active, payload, label, blocks }: TooltipProps) {
  if (!active) return null;
  const block = label ? blocks?.find((b) => label >= b.x1 && label <= b.x2) : undefined;
  if (block) {
    const fmt = (s: string) => (s.includes("T") ? longHour(s) : longDate(s));
    return (
      <div className="rounded-md border border-border bg-popover/95 p-3 font-mono text-[11px] shadow-lg backdrop-blur">
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          collection paused
        </div>
        <div className="mt-1.5 text-foreground">
          {fmt(block.start)} — {fmt(block.end)}
        </div>
      </div>
    );
  }
  if (!payload || payload.length === 0) return null;
  const rows = payload
    .filter((p) => p.value != null)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  if (rows.length === 0) return null;
  const total = rows.reduce((a, b) => a + (b.value ?? 0), 0);

  return (
    <div className="min-w-[180px] rounded-md border border-border bg-popover/95 p-3 font-mono text-[11px] shadow-lg backdrop-blur">
      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {(label as string).includes("T") ? longHour(label as string) : longDate(label as string)}
      </div>
      <div className="space-y-1">
        {rows.slice(0, 12).map((r) => (
          <div key={r.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-[2px]" style={{ background: r.color }} />
              {r.dataKey}
            </span>
            <span className="text-foreground">{usdFull(r.value ?? 0)}</span>
          </div>
        ))}
      </div>
      {rows.length > 1 ? (
        <div className="mt-1.5 flex items-center justify-between border-t border-border pt-1.5 text-muted-foreground">
          <span>total</span>
          <span className="text-primary">{usdFull(total)}</span>
        </div>
      ) : null}
    </div>
  );
}
