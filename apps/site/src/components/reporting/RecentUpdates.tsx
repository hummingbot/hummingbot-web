"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ACCENT } from "@/components/reporting/charts";
import { getActivity, type ActivityBucket } from "@/lib/reporting/api";
import { usdFull, count } from "@/lib/reporting/format";

const POLL_MS = 30_000; // server caches /api/recent-activity for 15s; 30s keeps it moving
const TICK_MS = 10_000; // re-render cadence for the age column
const STRIP_MINUTES = 60;
const LIST = 10; // snapshot rows under the strip

function agoShort(iso: string, now: number): string {
  const s = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/** The last STRIP_MINUTES complete minutes, zero-filled where no reports
 *  arrived, oldest → newest. Minute alignment is UTC on both ends. */
function buildSlots(buckets: ActivityBucket[], now: number): ActivityBucket[] {
  const minute = 60_000;
  const cur = Math.floor(now / minute) * minute;
  const byTime = new Map(buckets.map((b) => [new Date(b.bucket).getTime(), b]));
  const out: ActivityBucket[] = [];
  for (let i = STRIP_MINUTES; i >= 1; i--) {
    const t = cur - i * minute;
    out.push(
      byTime.get(t) ?? {
        bucket: new Date(t).toISOString(),
        snapshots: 0,
        instances: 0,
        volume_usdt: 0,
      },
    );
  }
  return out;
}

interface StripTipProps {
  active?: boolean;
  payload?: { payload?: ActivityBucket }[];
}

function StripTip({ active, payload }: StripTipProps) {
  const b = payload?.[0]?.payload;
  if (!active || !b) return null;
  return (
    <div className="rounded-md border border-border bg-popover/95 p-2.5 font-mono text-[11px] shadow-lg backdrop-blur">
      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {b.bucket.slice(11, 16)} UTC
      </div>
      <div className="mt-1 space-y-0.5 text-muted-foreground">
        <div>
          <span className="text-foreground">{count(b.snapshots)}</span> reports
        </div>
        <div>
          <span className="text-foreground">{count(b.instances)}</span> instances
        </div>
        <div>
          <span className="text-foreground">{usdFull(b.volume_usdt)}</span> volume
        </div>
      </div>
    </div>
  );
}

/** Live feed: each row is one per-minute snapshot of ingested reports — like
 *  a block explorer's recent blocks. Click a row or strip bar for the
 *  snapshot's individual reports. */
export default function RecentUpdates() {
  const router = useRouter();
  const [buckets, setBuckets] = useState<ActivityBucket[] | null>(null);
  const [bucketsError, setBucketsError] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  // Bucket of the snapshot row under the cursor — its strip bar lights up.
  const [hovered, setHovered] = useState<string | null>(null);

  // Each snapshot has a dedicated, linkable page keyed by its minute.
  const open = (b: ActivityBucket) =>
    router.push(`/reporting/snapshot/${encodeURIComponent(b.bucket.slice(0, 16))}`);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const data = await getActivity(STRIP_MINUTES + 2);
        if (!alive) return;
        setBuckets(data);
        setBucketsError(false);
        setNow(Date.now());
      } catch {
        if (!alive) return;
        setBucketsError(true);
      }
    };
    load();
    const poll = setInterval(load, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => {
      alive = false;
      clearInterval(poll);
      clearInterval(tick);
    };
  }, []);

  const slots = useMemo(
    () => (buckets ? buildSlots(buckets, now) : null),
    [buckets, now],
  );
  const snapshotRows = useMemo(
    () => (slots ? slots.slice(-LIST).reverse() : null),
    [slots],
  );

  return (
    <section
      className="reveal mb-8 rounded-lg border border-border bg-card p-6"
      style={{ animationDelay: "360ms" }}
    >
      <div className="mb-4">
        <h2 className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-primary" />
          Live feed
        </h2>
      </div>

      {bucketsError ? (
        <p className="py-6 text-center font-mono text-xs text-muted-foreground">
          live feed unavailable
        </p>
      ) : slots === null || snapshotRows === null ? (
        <p className="py-6 text-center font-mono text-xs text-muted-foreground">loading…</p>
      ) : (
        <>
          {/* ── per-minute activity strip ─────────────────────── */}
          <div className="mb-4">
            <ResponsiveContainer width="100%" height={56}>
              <BarChart
                data={slots}
                margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                barCategoryGap={1}
              >
                <XAxis dataKey="bucket" hide />
                <YAxis hide />
                <Tooltip content={<StripTip />} cursor={{ fill: ACCENT, fillOpacity: 0.1 }} />
                <Bar
                  dataKey="volume_usdt"
                  fill={ACCENT}
                  fillOpacity={0.7}
                  minPointSize={1}
                  onClick={(d) => {
                    const p = (d as { payload?: ActivityBucket }).payload;
                    if (p) open(p);
                  }}
                >
                  {slots.map((s) => (
                    <Cell
                      key={s.bucket}
                      cursor="pointer"
                      fillOpacity={hovered === null ? 0.7 : s.bucket === hovered ? 1 : 0.35}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
              <span>-60m</span>
              <span>volume per minute · click a bar or row to open a snapshot</span>
              <span>now</span>
            </div>
          </div>

          {/* ── latest snapshots ──────────────────────────────── */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs">
              <thead>
                <tr className="text-left font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  <th className="py-2 pr-3 font-bold">Snapshot</th>
                  <th className="py-2 pr-3 font-bold">Age</th>
                  <th className="py-2 pr-3 text-right font-bold">Reports</th>
                  <th className="py-2 pr-3 text-right font-bold">Instances</th>
                  <th className="py-2 text-right font-bold">Volume</th>
                </tr>
              </thead>
              <tbody>
                {snapshotRows.map((s) => {
                  const empty = s.snapshots === 0;
                  return (
                    <tr
                      key={s.bucket}
                      onClick={() => open(s)}
                      onMouseEnter={() => setHovered(s.bucket)}
                      onMouseLeave={() => setHovered(null)}
                      className={`cursor-pointer border-t border-border transition-colors hover:bg-muted/50 ${
                        empty ? "opacity-40" : ""
                      }`}
                    >
                      <td className="w-28 py-2 pr-3 text-foreground">
                        {s.bucket.slice(11, 16)} UTC
                      </td>
                      <td className="w-24 py-2 pr-3 text-muted-foreground">
                        {agoShort(s.bucket, now)}
                      </td>
                      <td className="py-2 pr-3 text-right text-muted-foreground">
                        {count(s.snapshots)}
                      </td>
                      <td className="py-2 pr-3 text-right text-muted-foreground">
                        {count(s.instances)}
                      </td>
                      <td className="py-2 text-right text-foreground">
                        {usdFull(s.volume_usdt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

    </section>
  );
}
