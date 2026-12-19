import { urls } from "@/config/site";

/** One listing from Botcamp's public agent catalogue (GET /api/agents). */
export type LibraryStrategy = {
  slug: string;
  name: string;
  description: string;
  author: string;
  free: boolean;
  url: string;
};

type RawListing = {
  slug?: unknown;
  name?: unknown;
  description?: unknown;
  author?: { name?: unknown } | null;
  free?: unknown;
};

/** Keeps the listings that have what a card shows, in the catalogue's order. */
export function parseLibrary(data: unknown): LibraryStrategy[] {
  const listings = (data as { listings?: unknown } | null)?.listings;
  if (!Array.isArray(listings)) return [];
  return (listings as RawListing[]).flatMap((l) => {
    if (typeof l.slug !== "string" || typeof l.name !== "string") return [];
    return [
      {
        slug: l.slug,
        name: l.name,
        description: typeof l.description === "string" ? l.description : "",
        author: typeof l.author?.name === "string" ? l.author.name : "",
        free: l.free === true,
        url: `${urls.strategyLibrary}/${encodeURIComponent(l.slug)}`,
      },
    ];
  });
}

/**
 * The Strategy Library's first strategies, from Botcamp's public catalogue
 * (anonymous, metadata only: what's in it is validated and clonable into
 * Condor). Cached for an hour; [] when Botcamp can't be reached.
 */
export async function getLibraryStrategies(limit = 3): Promise<LibraryStrategy[]> {
  try {
    const res = await fetch(`${urls.education}/api/agents`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    return parseLibrary(await res.json()).slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * Specific strategies from the catalogue, in the order given (the home picks
 * hedged ones). Reads up to a few catalogue pages; listings that aren't found
 * are skipped, and if none are, falls back to the first ones.
 */
export async function getStrategiesBySlug(slugs: string[], fallback = 3): Promise<LibraryStrategy[]> {
  const found = new Map<string, LibraryStrategy>();
  let first: LibraryStrategy[] = [];
  try {
    for (let page = 1; page <= 3 && found.size < slugs.length; page++) {
      const res = await fetch(`${urls.education}/api/agents?page=${page}`, { next: { revalidate: 3600 } });
      if (!res.ok) break;
      const listings = parseLibrary(await res.json());
      if (page === 1) first = listings.slice(0, fallback);
      if (listings.length === 0) break;
      for (const l of listings) if (slugs.includes(l.slug)) found.set(l.slug, l);
    }
  } catch {
    // Botcamp unreachable: the section shows no cards.
  }
  const picked = slugs.flatMap((slug) => (found.has(slug) ? [found.get(slug)!] : []));
  return picked.length > 0 ? picked : first;
}
