"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  getByExchangeFor,
  getConnectorStats,
  type ByExchangePoint,
  type ByVersionPoint,
} from "@/lib/reporting/api";
import type { Packed, PackedHours } from "@/lib/reporting/pack";
import { usdFull, pct, count, tickDate, tickHour, daysBetween } from "@/lib/reporting/format";
import { isProduction, isOfficial } from "@/lib/reporting/exchanges";
import OfficialBadge from "@/components/reporting/OfficialBadge";
import {
  Empty,
  Legend,
  StackedBars,
  SERIES_COLORS,
  GRID_STROKE,
  OTHER_KEY,
  seriesColors,
  type Row,
  type Series,
  type GapBlock,
} from "@/components/reporting/charts";

const RANGES = [
  { label: "1D", days: 1 },
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "1Y", days: 365 },
  { label: "ALL", days: Infinity },
];
const DEFAULT_RANGE = 0; // 1D — land on the live hourly view; ALL is ?range=ALL

const RANK_COLLAPSED = 10; // rankings shown before "show more" reveals the rest
const GAP_DAYS = 1; // any missing day counts as a collection pause

function cutoff(days: number): string {
  if (!isFinite(days)) return "0000-01-01";
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function shiftDay(date: string, days: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

type Outage = { start: string; end: string }; // last date before / first date after

function nullRow(date: string, keys: string[]): Row {
  const r: Row = { date };
  for (const k of keys) r[k] = null;
  return r;
}

/** Fill every missing day with a null row so a gap occupies its true
 *  proportional width on the axis, then shade ONLY real collection pauses.
 *
 *  Shaded blocks come from `outages` — gaps in the GLOBAL feed (no connector
 *  reported at all) — never from per-connector gaps. Otherwise, filtering to a
 *  connector that simply idled on some days would paint those days as
 *  "collection paused", which they weren't. `leading` is the outage a range
 *  starts inside of; its visible portion (`from` → first data point) is
 *  filled too. */
function insertGaps(
  rows: Row[],
  keys: string[],
  leading: Outage | null,
  from: string,
  outages: Outage[],
): Series {
  const out: Row[] = [];
  if (leading && rows.length > 0) {
    const first = rows[0].date as string;
    for (let d = from; d < first; d = shiftDay(d, 1)) out.push(nullRow(d, keys));
  }
  for (let i = 0; i < rows.length; i++) {
    const cur = rows[i];
    out.push(cur);
    const next = rows[i + 1];
    if (next && daysBetween(cur.date as string, next.date as string) > GAP_DAYS) {
      const start = shiftDay(cur.date as string, 1);
      const end = shiftDay(next.date as string, -1);
      for (let d = start; d <= end; d = shiftDay(d, 1)) out.push(nullRow(d, keys));
    }
  }
  // Shade real collection pauses only, clipped to the rendered window.
  const blocks: GapBlock[] = [];
  if (out.length > 0) {
    const lo = out[0].date as string;
    const hi = out[out.length - 1].date as string;
    for (const o of outages) {
      const ps = shiftDay(o.start, 1); // first paused day
      const pe = shiftDay(o.end, -1); // last paused day
      if (pe < lo || ps > hi) continue; // outage outside the rendered window
      blocks.push({ x1: ps < lo ? lo : ps, x2: pe > hi ? hi : pe, start: ps, end: pe });
    }
  }
  return { rows: out, blocks };
}

/** Long → wide pivot: one row per date, one column per kept key. */
function pivot<T extends { date: string; volume_usdt: number }>(
  rows: T[],
  getKey: (r: T) => string,
  keep: Set<string>,
): Row[] {
  const byDate = new Map<string, Row>();
  for (const r of rows) {
    const key = getKey(r);
    if (!keep.has(key)) continue;
    let row = byDate.get(r.date);
    if (!row) {
      row = { date: r.date };
      byDate.set(r.date, row);
    }
    row[key] = ((row[key] as number) ?? 0) + r.volume_usdt;
  }
  return Array.from(byDate.values()).sort((a, b) =>
    (a.date as string) < (b.date as string) ? -1 : 1,
  );
}

function findOutages(dates: string[]): Outage[] {
  const out: Outage[] = [];
  for (let i = 1; i < dates.length; i++) {
    if (daysBetween(dates[i - 1], dates[i]) > GAP_DAYS) {
      out.push({ start: dates[i - 1], end: dates[i] });
    }
  }
  return out;
}

export default function Dashboard({
  packed,
  hourly,
}: {
  packed: Packed;
  hourly: PackedHours | null;
}) {
  // ?range=7D&connectors=binance_perpetual,binance makes any view linkable:
  // params seed the controls on load, and the URL tracks every change.
  const searchParams = useSearchParams();
  const [rangeIdx, setRangeIdx] = useState(() => {
    const r = searchParams.get("range")?.toUpperCase();
    const i = RANGES.findIndex((x) => x.label === r);
    return i >= 0 ? i : DEFAULT_RANGE;
  });
  const [selected, setSelected] = useState<string[]>(() =>
    (searchParams.get("connectors") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
  const [showAll, setShowAll] = useState(false);
  const [rankExpanded, setRankExpanded] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const p = new URLSearchParams();
    if (rangeIdx !== DEFAULT_RANGE) p.set("range", RANGES[rangeIdx].label);
    if (selected.length) p.set("connectors", selected.join(","));
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [rangeIdx, selected]);

  const from = cutoff(RANGES[rangeIdx].days);
  const compactAxis = RANGES[rangeIdx].days > 180;
  // 1D and 7D render hourly buckets (sliding window from the raw hypertable);
  // wider ranges use the daily aggregate.
  const oneDay = RANGES[rangeIdx].days === 1;
  const hourlyRange = RANGES[rangeIdx].days <= 7;
  const hourlyMode = hourlyRange && hourly !== null;
  const hourlyMissing = hourlyRange && hourly === null;

  // Slice the packed 168h axis to the range, expand to long rows, and find
  // empty-hour runs — those render as collection-pause blocks.
  const hourlyData = useMemo(() => {
    if (!hourly) return null;
    const span = oneDay ? 24 : 168;
    const hours = hourly.hours.slice(Math.max(0, hourly.hours.length - span));
    const first = hours[0] ?? "";
    const firstIdx = hourly.hours.length - hours.length;
    const ex: ByExchangePoint[] = [];
    for (const [exchange, vals] of Object.entries(hourly.exchanges)) {
      for (let i = firstIdx; i < vals.length; i++) {
        const v = vals[i];
        if (v !== null) ex.push({ date: hourly.hours[i], exchange, volume_usdt: v });
      }
    }
    const ver: ByVersionPoint[] = [];
    for (const [version, vals] of Object.entries(hourly.versions)) {
      for (let i = firstIdx; i < vals.length; i++) {
        const v = vals[i];
        if (v !== null) ver.push({ date: hourly.hours[i], version, volume_usdt: v });
      }
    }
    const filled = new Set(ex.map((r) => r.date));
    const blocks: GapBlock[] = [];
    let runStart: string | null = null;
    let runEnd = "";
    let runLen = 0;
    const flush = () => {
      if (runStart && runLen >= 3) {
        blocks.push({ x1: runStart, x2: runEnd, start: runStart, end: runEnd });
      }
      runStart = null;
      runLen = 0;
    };
    for (const h of hours) {
      if (!filled.has(h)) {
        if (!runStart) runStart = h;
        runEnd = h;
        runLen++;
      } else {
        flush();
      }
    }
    flush();
    void first;
    return { hours, ex, ver, blocks };
  }, [hourly, oneDay]);

  // ── unpack the columnar payload into the long rows the pivots consume ──
  const byExchange = useMemo(() => {
    const out: ByExchangePoint[] = [];
    for (const [exchange, vals] of Object.entries(packed.exchanges)) {
      vals.forEach((v, i) => {
        if (v !== null) out.push({ date: packed.dates[i], exchange, volume_usdt: v });
      });
    }
    return out;
  }, [packed]);
  const byVersion = useMemo(() => {
    const out: ByVersionPoint[] = [];
    for (const [version, vals] of Object.entries(packed.versions)) {
      vals.forEach((v, i) => {
        if (v !== null) out.push({ date: packed.dates[i], version, volume_usdt: v });
      });
    }
    return out;
  }, [packed]);
  // Long-tail rollup matching the current scope — keeps total bar heights
  // exact even though the tail isn't shipped per-connector.
  const otherRows = useMemo(() => {
    const src = showAll ? packed.othersAll : packed.othersOfficial;
    const out: { date: string; volume_usdt: number }[] = [];
    src.forEach((v, i) => {
      if (v !== null) out.push({ date: packed.dates[i], volume_usdt: v });
    });
    return out;
  }, [packed, showAll]);

  // Selections beyond the shipped pack fetch their series on demand.
  const shippedSet = useMemo(() => new Set(Object.keys(packed.exchanges)), [packed]);
  const [extra, setExtra] = useState<Record<string, ByExchangePoint[]>>({});
  const [extraError, setExtraError] = useState(false);
  useEffect(() => {
    const missing = selected.filter((e) => !shippedSet.has(e) && !(e in extra));
    if (missing.length === 0) return;
    let alive = true;
    getByExchangeFor(missing)
      .then((rows) => {
        if (!alive) return;
        setExtra((prev) => {
          const next = { ...prev };
          for (const m of missing) next[m] = rows.filter((r) => r.exchange === m);
          return next;
        });
        setExtraError(false);
      })
      .catch(() => {
        if (alive) setExtraError(true);
      });
    return () => {
      alive = false;
    };
  }, [selected, shippedSet, extra]);

  // Outages from the full (unfiltered) feed, so a range that starts mid-pause
  // still knows about it even though no jump is visible between its rows.
  const outages = useMemo(() => findOutages(packed.dates), [packed]);
  const pausedAtStart = outages.find((o) => from > o.start && from < o.end) ?? null;

  // Test/demo surfaces are always hidden; the toggle widens scope from the
  // official Hummingbot connectors to every community-built one.
  const inScope = useMemo(
    () => (name: string) => isProduction(name) && (showAll || isOfficial(name)),
    [showAll],
  );

  // Range + scope applied once; every chart derives from this slice. In
  // hourly mode the bucket timestamp takes the `date` seat so the pivot,
  // rankings, and charts work unchanged.
  const scoped = useMemo(() => {
    if (hourlyMode) {
      return hourlyData!.ex.filter((d) => inScope(d.exchange));
    }
    if (hourlyMissing) return [];
    const extraSelected = selected.flatMap((e) => extra[e] ?? []);
    return [...byExchange, ...extraSelected].filter(
      (d) => d.date >= from && inScope(d.exchange),
    );
  }, [byExchange, from, inScope, hourlyMode, hourlyMissing, hourlyData, selected, extra]);

  // Rankings (range + scope), volume + share.
  const rankings = useMemo(() => {
    const sums = new Map<string, number>();
    for (const d of scoped) {
      sums.set(d.exchange, (sums.get(d.exchange) ?? 0) + d.volume_usdt);
    }
    const grand = Array.from(sums.values()).reduce((a, b) => a + b, 0) || 1;
    return Array.from(sums.entries())
      .map(([exchange, volume]) => ({ exchange, volume, share: (volume / grand) * 100 }))
      .sort((a, b) => b.volume - a.volume);
  }, [scoped]);

  // Universe of connectors selectable under the current scope, ordered to
  // match the rankings (range volume); connectors idle in the range follow
  // in all-time order.
  const universe = useMemo(() => {
    const ranked = rankings.map((r) => r.exchange);
    const seen = new Set(ranked);
    const rest = packed.totals.map(([e]) => e).filter((e) => inScope(e) && !seen.has(e));
    return [...ranked, ...rest];
  }, [rankings, packed, inScope]);

  // Community connectors currently out of scope (test surfaces don't count —
  // they're never shown).
  const hiddenCount = packed.totals.length - universe.length;

  const pinnedConnectors = useMemo(
    () => packed.totals.map(([e]) => e).filter(isOfficial).slice(0, SERIES_COLORS.length),
    [packed],
  );

  // Which connectors to stack: explicit selection (∩ scope) else top 8.
  const explicitSel = selected.filter(inScope).length > 0;
  const stackKeys = useMemo(() => {
    const inSel = selected.filter(inScope);
    if (inSel.length) return inSel.slice(0, 12);
    return rankings.slice(0, 8).map((r) => r.exchange);
  }, [selected, inScope, rankings]);

  // In default (top-8) mode the long tail is rolled into an "other" segment
  // so each bar's height equals the true total for the interval. An explicit
  // selection means "show me just these", so no remainder there.
  const barKeys = useMemo(
    () => (explicitSel ? stackKeys : [...stackKeys, OTHER_KEY]),
    [explicitSel, stackKeys],
  );

  // ── instance counts (server-side: distinct counts can't be derived from
  // the volume feeds, and the cross-connector total isn't a column sum) ──
  // Window param mirroring the chart's data source.
  const statsWindow = hourlyRange
    ? `hours=${oneDay ? 24 : 168}`
    : isFinite(RANGES[rangeIdx].days)
      ? `from=${from}`
      : "";

  // Per-connector counts for the rankings table — one fetch per range.
  const [instancesByConnector, setInstancesByConnector] =
    useState<Record<string, number> | null>(null);
  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- as in reporting-v2: clears the counts per range
    setInstancesByConnector(null);
    getConnectorStats(statsWindow)
      .then((s) => {
        if (alive) {
          setInstancesByConnector(
            Object.fromEntries(s.connectors.map((c) => [c.exchange, c.instances])),
          );
        }
      })
      .catch((err) => console.error("connector stats unavailable:", err));
    return () => {
      alive = false;
    };
  }, [statsWindow]);

  // Distinct instances across exactly the connectors the volume chart shows
  // (the explicit selection, else the whole in-scope universe). Sorted so the
  // URL — and thus the HTTP cache key — is stable across re-renders.
  const headQuery = useMemo(() => {
    const keys = explicitSel ? stackKeys : universe;
    const list = encodeURIComponent([...keys].sort().join(","));
    return `${statsWindow}${statsWindow ? "&" : ""}exchanges=${list}`;
  }, [explicitSel, stackKeys, universe, statsWindow]);
  const [headStats, setHeadStats] = useState<{ query: string; instances: number } | null>(null);
  useEffect(() => {
    let alive = true;
    getConnectorStats(headQuery)
      .then((s) => {
        if (alive) setHeadStats({ query: headQuery, instances: s.instances });
      })
      .catch((err) => console.error("instance count unavailable:", err));
    return () => {
      alive = false;
    };
  }, [headQuery]);
  // Tagging the response with its query drops stale counts during refetch.
  const headInstances = headStats?.query === headQuery ? headStats.instances : null;

  // Total of what the connector chart stacks: the selection, else the whole
  // scope including the long-tail rollup (daily mode ships the tail as one
  // series; hourly rows already carry every connector).
  const chartVolume = useMemo(() => {
    const keys = explicitSel ? new Set(stackKeys) : null;
    let sum = 0;
    for (const r of rankings) if (!keys || keys.has(r.exchange)) sum += r.volume;
    if (!keys && !hourlyMode) {
      for (const r of otherRows) if (r.date >= from) sum += r.volume_usdt;
    }
    return sum;
  }, [rankings, stackKeys, explicitSel, hourlyMode, otherRows, from]);

  const exchangeSeries = useMemo(() => {
    const wide = pivot(scoped, (r) => r.exchange, new Set(stackKeys));
    if (!explicitSel) {
      const totals = new Map<string, number>();
      for (const d of scoped) {
        totals.set(d.date, (totals.get(d.date) ?? 0) + d.volume_usdt);
      }
      // The long tail beyond the shipped pack (hourly rows carry every
      // connector, so nothing to add there).
      if (!hourlyMode) {
        for (const r of otherRows) {
          if (r.date >= from) totals.set(r.date, (totals.get(r.date) ?? 0) + r.volume_usdt);
        }
      }
      // A date can be tail-only; it still needs a row or the axis would
      // show a hole where there was volume.
      const byDate = new Map(wide.map((r) => [r.date as string, r]));
      for (const date of totals.keys()) {
        if (!byDate.has(date)) {
          const row: Row = { date };
          byDate.set(date, row);
          wide.push(row);
        }
      }
      wide.sort((a, b) => ((a.date as string) < (b.date as string) ? -1 : 1));
      for (const row of wide) {
        const stacked = stackKeys.reduce((a, k) => a + ((row[k] as number) ?? 0), 0);
        row[OTHER_KEY] = Math.max(0, (totals.get(row.date as string) ?? 0) - stacked);
      }
    }
    if (hourlyMode) {
      const byDate = new Map(wide.map((r) => [r.date as string, r]));
      const rows = hourlyData!.hours.map((h) => byDate.get(h) ?? nullRow(h, barKeys));
      return { rows, blocks: hourlyData!.blocks };
    }
    return insertGaps(wide, barKeys, pausedAtStart, from, outages);
  }, [scoped, stackKeys, barKeys, explicitSel, pausedAtStart, from, outages, hourlyMode, hourlyData, otherRows]);

  // Same source swap for the version dimension.
  const versionRows = useMemo(() => {
    if (hourlyMode) {
      return hourlyData!.ver;
    }
    if (hourlyMissing) return [];
    return byVersion.filter((d) => d.date >= from);
  }, [byVersion, from, hourlyMode, hourlyMissing, hourlyData]);

  // Version totals are connector-scope-agnostic (the feed has no cross
  // dimension), so this sums everything the version feed has in the window.
  const versionVolume = useMemo(
    () => versionRows.reduce((a, r) => a + r.volume_usdt, 0),
    [versionRows],
  );

  const versionKeys = useMemo(() => {
    const sums = new Map<string, number>();
    for (const d of versionRows) {
      sums.set(d.version, (sums.get(d.version) ?? 0) + d.volume_usdt);
    }
    return Array.from(sums.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([v]) => v);
  }, [versionRows]);

  const versionSeries = useMemo(() => {
    const wide = pivot(versionRows, (r) => r.version, new Set(versionKeys));
    if (hourlyMode) {
      const byDate = new Map(wide.map((r) => [r.date as string, r]));
      const rows = hourlyData!.hours.map((h) => byDate.get(h) ?? nullRow(h, versionKeys));
      return { rows, blocks: hourlyData!.blocks };
    }
    return insertGaps(wide, versionKeys, pausedAtStart, from, outages);
  }, [versionRows, versionKeys, pausedAtStart, from, outages, hourlyMode, hourlyData]);

  const filteredList = universe.filter((e) =>
    e.toLowerCase().includes(search.toLowerCase()),
  );
  const toggle = (e: string) =>
    setSelected((s) => (s.includes(e) ? s.filter((x) => x !== e) : [...s, e]));

  const axisTick = hourlyMode
    ? oneDay
      ? tickHour
      : (h: string) => tickDate(h.slice(0, 10), false)
    : (d: string) => tickDate(d, compactAxis);
  // 7D hourly: tick only at UTC midnights so labels read as days.
  const axisTicks =
    hourlyMode && !oneDay
      ? hourlyData!.hours.filter((h) => h.slice(11, 16) === "00:00")
      : undefined;
  // The all-time top official connectors keep their color in every range.
  const exchangeColor = seriesColors(stackKeys, pinnedConnectors);
  const versionColor = seriesColors(versionKeys);

  return (
    <div className="space-y-6">
      {/* ── controls ───────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          options={RANGES.map((r) => r.label)}
          active={rangeIdx}
          onChange={setRangeIdx}
        />
        <div className="flex items-center gap-3">
          {hiddenCount > 0 && !showAll ? (
            <span className="font-mono text-xs text-muted-foreground">
              {hiddenCount} community connectors hidden
            </span>
          ) : null}
          <Segmented
            options={["Official", "All"]}
            active={showAll ? 1 : 0}
            onChange={(i) => setShowAll(i === 1)}
          />
        </div>
      </div>

      {/* ── trade volume, stacked by connector + filter ───── */}
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <Panel
          title={hourlyRange ? "Hourly trade volume" : "Daily trade volume"}
          meta={<StatsLine volume={chartVolume} instances={headInstances} />}
          delay={80}
        >
          {hourlyMissing ? (
            <Empty label="Hourly feed unavailable" />
          ) : (
            <>
              <Legend keys={barKeys} colorOf={exchangeColor} />
              <StackedBars
                series={exchangeSeries}
                keys={barKeys}
                colorOf={exchangeColor}
                axisTick={axisTick}
                ticks={axisTicks}
              />
            </>
          )}
        </Panel>

        <Panel
          title="Connectors"
          meta={showAll ? `${universe.length} shown` : `${universe.length} official`}
          delay={200}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter connectors…"
            className="mb-3 h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 font-mono text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          {selected.filter(inScope).length > 0 ? (
            <button
              onClick={() => setSelected([])}
              className="mb-2 text-left font-mono text-xs text-primary underline-offset-4 hover:underline"
            >
              clear {selected.filter(inScope).length} selected → top 8
            </button>
          ) : null}
          <div className="max-h-[260px] space-y-0.5 overflow-y-auto pr-1">
            {filteredList.map((e) => {
              const active = stackKeys.includes(e);
              const official = isOfficial(e);
              return (
                <label
                  key={e}
                  className="flex cursor-pointer items-center gap-2 rounded-sm px-1.5 py-1 font-mono text-xs transition-colors hover:bg-muted/50"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(e)}
                    onChange={() => toggle(e)}
                    className="accent-primary"
                  />
                  <span
                    className="h-2 w-2 shrink-0 rounded-[2px]"
                    style={{
                      background: active ? exchangeColor(e, stackKeys.indexOf(e)) : GRID_STROKE,
                    }}
                  />
                  <span className={official ? "text-muted-foreground" : "text-muted-foreground/60"}>
                    {e}
                  </span>
                  {official && showAll ? (
                    <span className="ml-auto">
                      <OfficialBadge name={e} />
                    </span>
                  ) : null}
                </label>
              );
            })}
            {filteredList.length === 0 ? <Empty label="No connectors match" /> : null}
          </div>
        </Panel>
      </div>

      {/* ── rankings ───────────────────────────────────────── */}
      <Panel
        title="Connector rankings"
        meta={
          rankExpanded || rankings.length <= RANK_COLLAPSED
            ? `${rankings.length} in range`
            : `top ${RANK_COLLAPSED} of ${rankings.length}`
        }
        delay={240}
      >
        {rankings.length === 0 ? (
          <Empty label="No data in range" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs">
              <thead>
                <tr className="text-left font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  <th className="py-2 pr-3 font-bold">#</th>
                  <th className="py-2 pr-3 font-bold">Connector</th>
                  <th className="py-2 pr-3 text-right font-bold">Volume</th>
                  <th className="py-2 px-3 text-right font-bold">Instances</th>
                  <th className="py-2 pl-3 text-right font-bold">Share</th>
                </tr>
              </thead>
              <tbody>
                {(rankExpanded ? rankings : rankings.slice(0, RANK_COLLAPSED)).map((r, i) => (
                  <tr
                    key={r.exchange}
                    className="border-t border-border transition-colors hover:bg-muted/50"
                  >
                    <td className="py-2 pr-3 text-muted-foreground/60">
                      {String(i + 1).padStart(2, "0")}
                    </td>
                    <td className="py-2 pr-3 text-foreground">
                      <span className="inline-flex items-center gap-2">
                        {r.exchange}
                        {isOfficial(r.exchange) ? <OfficialBadge name={r.exchange} /> : null}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-right text-muted-foreground">
                      {usdFull(r.volume)}
                    </td>
                    <td className="py-2 px-3 text-right text-muted-foreground">
                      {instancesByConnector
                        ? instancesByConnector[r.exchange] != null
                          ? count(instancesByConnector[r.exchange])
                          : "—" // ranked on seed-era volume; no live instance data
                        : null}
                    </td>
                    <td className="py-2 pl-3 text-right">
                      <span className="inline-flex items-center gap-2">
                        <span className="hidden h-1 w-16 overflow-hidden rounded-full bg-muted sm:block">
                          <span
                            className="block h-full bg-primary"
                            style={{ width: `${Math.min(100, r.share)}%` }}
                          />
                        </span>
                        <span className="w-12 text-right text-muted-foreground">
                          {pct(r.share)}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rankings.length > RANK_COLLAPSED ? (
              <button
                onClick={() => setRankExpanded((v) => !v)}
                className="mt-3 font-mono text-xs text-primary underline-offset-4 hover:underline"
              >
                {rankExpanded
                  ? "show less"
                  : `show ${rankings.length - RANK_COLLAPSED} more`}
              </button>
            ) : null}
          </div>
        )}
      </Panel>

      {/* ── by version ─────────────────────────────────────── */}
      <Panel
        title="Volume by Hummingbot version"
        meta={<StatsLine volume={versionVolume} />}
        delay={280}
      >
        <Legend keys={versionKeys} colorOf={versionColor} />
        <StackedBars
          series={versionSeries}
          keys={versionKeys}
          colorOf={versionColor}
          axisTick={axisTick}
          ticks={axisTicks}
          emptyLabel={hourlyMissing ? "Hourly feed unavailable" : undefined}
        />
      </Panel>
    </div>
  );
}

/* ─────────────────────────── primitives ─────────────────────────── */

function Panel({
  title,
  meta,
  children,
  delay,
}: {
  title: string;
  meta?: React.ReactNode;
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <section
      className="reveal rounded-lg border border-border bg-card p-6"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
        {meta == null ? null : typeof meta === "string" ? (
          <span className="font-mono text-[10px] text-muted-foreground">{meta}</span>
        ) : (
          meta
        )}
      </div>
      {children}
    </section>
  );
}

/** Chart-header stats: range total volume, plus the distinct instance count
 *  once it arrives (it lags the render by one stats fetch). */
function StatsLine({ volume, instances }: { volume: number; instances?: number | null }) {
  return (
    <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
      <span className="font-medium text-foreground">{usdFull(volume)}</span> volume
      {instances != null ? (
        <>
          {" · "}
          <span className="font-medium text-foreground">{count(instances)}</span> instances
        </>
      ) : null}
    </span>
  );
}

function Segmented({
  options,
  active,
  onChange,
}: {
  options: string[];
  active: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="inline-flex rounded-md border border-border bg-card p-0.5">
      {options.map((o, i) => (
        <button
          key={o}
          onClick={() => onChange(i)}
          className={`rounded-sm px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
            i === active
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
