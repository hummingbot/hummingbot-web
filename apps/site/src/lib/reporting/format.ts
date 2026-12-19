export function usd(n: number): string {
  if (!isFinite(n)) return "—";
  const a = Math.abs(n);
  if (a >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export function usdFull(n: number): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

/** usdFull with each digit masked — keeps "$" and comma grouping so the
 *  magnitude (digit count) shows, but the actual figure stays private. */
export function usdMasked(n: number): string {
  return usdFull(n).replace(/\d/g, "•");
}

export function count(n: number): string {
  return n.toLocaleString("en-US");
}

export function pct(n: number): string {
  return `${n.toFixed(n >= 10 ? 0 : 1)}%`;
}

export function ago(iso: string | null): string {
  if (!iso) return "no live data yet";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2025-01-24" -> "Jan 2025" */
export function monthYear(date: string | null): string {
  if (!date) return "—";
  const [y, m] = date.split("-");
  return `${MONTHS[+m - 1]} ${y}`;
}

/** Axis tick label. Wide ranges collapse to month/year, tight ranges show the day. */
export function tickDate(date: string, compact: boolean): string {
  const [y, m, d] = date.split("-");
  if (compact) return `${MONTHS[+m - 1]} ${y.slice(2)}`;
  return `${MONTHS[+m - 1]} ${+d}`;
}

/** "2026-06-08" -> "Jun 8, 2026" */
export function longDate(date: string): string {
  const [y, m, d] = date.split("-");
  return `${MONTHS[+m - 1]} ${+d}, ${y}`;
}

/** "2026-06-11T06:00:00+00:00" -> "06:00" (UTC bucket label) */
export function tickHour(iso: string): string {
  return iso.slice(11, 16);
}

/** "2026-06-11T06:00:00+00:00" -> "Jun 11, 06:00 UTC" */
export function longHour(iso: string): string {
  return `${longDate(iso.slice(0, 10))}, ${iso.slice(11, 16)} UTC`;
}

export function daysBetween(a: string, b: string): number {
  return Math.round(
    (new Date(b + "T00:00:00Z").getTime() - new Date(a + "T00:00:00Z").getTime()) /
      86_400_000,
  );
}
