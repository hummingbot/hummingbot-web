import { EXCHANGES, MARKET_TYPES, type MarketType } from "./exchanges";
import { getLatestRelease, getRepoStats } from "./github";
import { REPORTED } from "./reporting-headline";
import type { Summary } from "./reporting/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "https://api.coinalpha.com";

export interface CategoryStat {
  type: MarketType;
  count: number;
  pct: number;
}

export interface HomeTelemetry {
  reported: typeof REPORTED;
  liveSummary: Summary | null;
  github: {
    stars: number | null;
    forks: number | null;
    latestRelease: string | null;
  };
  exchangeCount: number;
  connectorPairs: number;
  categories: CategoryStat[];
}

async function fetchLiveSummaryFast(): Promise<Summary | null> {
  try {
    const res = await fetch(`${API_BASE}/api/summary`, {
      signal: AbortSignal.timeout(1500),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Summary;
    if (typeof data.volume_all_time !== "number") return null;
    return data;
  } catch {
    return null;
  }
}

export async function getHomeTelemetry(): Promise<HomeTelemetry> {
  const [liveSummary, repoStats, latestRelease] = await Promise.all([
    fetchLiveSummaryFast(),
    getRepoStats("hummingbot"),
    getLatestRelease("hummingbot"),
  ]);

  const counts = new Map<MarketType, number>();
  for (const t of MARKET_TYPES) counts.set(t, 0);
  let connectorPairs = 0;
  for (const ex of EXCHANGES) {
    for (const t of ex.types) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
      connectorPairs++;
    }
  }

  const maxCount = Math.max(...Array.from(counts.values()), 1);
  const categories: CategoryStat[] = MARKET_TYPES.map((type) => {
    const count = counts.get(type) ?? 0;
    return {
      type,
      count,
      pct: Math.round((count / maxCount) * 100),
    };
  });

  return {
    reported: REPORTED,
    liveSummary,
    github: {
      stars: repoStats?.stars ?? null,
      forks: repoStats?.forks ?? null,
      latestRelease,
    },
    exchangeCount: EXCHANGES.length,
    connectorPairs,
    categories,
  };
}
