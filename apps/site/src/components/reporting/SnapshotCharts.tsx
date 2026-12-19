"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ACCENT, GRID_STROKE, seriesColors } from "@/components/reporting/charts";
import { usd, usdFull } from "@/lib/reporting/format";

export type Slice = { name: string; volume: number };

interface BarTipProps {
  active?: boolean;
  payload?: { payload?: Slice }[];
  total: number;
}

function BarTip({ active, payload, total }: BarTipProps) {
  const d = payload?.[0]?.payload;
  if (!active || !d) return null;
  return (
    <div className="rounded-md border border-border bg-popover/95 p-2.5 font-mono text-[11px] shadow-lg backdrop-blur">
      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {d.name}
      </div>
      <div className="mt-1 text-foreground">
        {usdFull(d.volume)}
        <span className="ml-2 text-muted-foreground">
          {((d.volume / (total || 1)) * 100).toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

/** Horizontal bars, one per connector/version, palette-matched. */
function VolumeBars({ data, total }: { data: Slice[]; total: number }) {
  const colorOf = seriesColors(data.map((d) => d.name));
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 30)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="2 4" stroke={GRID_STROKE} horizontal={false} />
        <XAxis
          type="number"
          tickFormatter={usd}
          stroke={GRID_STROKE}
          tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={150}
          stroke={GRID_STROKE}
          tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={<BarTip total={total} />} cursor={{ fill: ACCENT, fillOpacity: 0.08 }} />
        <Bar dataKey="volume" radius={[0, 3, 3, 0]} fillOpacity={0.85}>
          {data.map((d, i) => (
            <Cell
              key={d.name}
              fill={colorOf(d.name, i)}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** The two per-minute breakdowns, side by side. */
export default function SnapshotCharts({
  byConnector,
  byVersion,
  total,
}: {
  byConnector: Slice[];
  byVersion: Slice[];
  total: number;
}) {
  return (
    <div className="mb-8 grid gap-6 lg:grid-cols-2">
      {[
        ["Volume by connector", byConnector],
        ["Volume by version", byVersion],
      ].map(([title, data]) => (
        <section key={title as string} className="reveal rounded-lg border border-border bg-card p-6">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {title as string}
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground">USDT</span>
          </div>
          {(data as Slice[]).length === 0 ? (
            <p className="py-12 text-center font-mono text-xs text-muted-foreground">
              no reports in this minute
            </p>
          ) : (
            <VolumeBars data={data as Slice[]} total={total} />
          )}
        </section>
      ))}
    </div>
  );
}
