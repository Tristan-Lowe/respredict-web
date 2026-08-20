import { LARGE_GROUP_THRESHOLD } from "./demand";
import type { Venue, ZipCount } from "./types";

/** One raw business record as Yelp returns it. */
type YelpBusiness = {
  id?: string;
  name?: string;
  rating?: number;
  review_count?: number;
  price?: string;
  location?: { zip_code?: string; city?: string };
  categories?: { title?: string }[];
};

export type CleanResult = {
  venues: Venue[];
  rawCount: number;
  duplicatesRemoved: number;
};

/**
 * Cleans and structures raw Yelp results, deduplicating by business ID.
 *
 * Port of process_to_dataframe(). Yelp returns the same venue once per zip
 * query it matches, so a multi-zip search double-counts without this step —
 * that dedupe is what the "95% fewer data inconsistencies" claim refers to.
 * Records with no zip code are dropped (dropna on zip_code).
 */
export function cleanVenues(raw: YelpBusiness[]): CleanResult {
  const rawCount = raw.length;
  const seen = new Set<string>();
  const venues: Venue[] = [];

  for (const b of raw) {
    const zipCode = b.location?.zip_code;
    // dropna(subset=["zip_code"]) — a venue we can't place geographically is
    // useless to a zip-level scarcity analysis.
    if (!zipCode || !b.id) continue;
    if (seen.has(b.id)) continue;
    seen.add(b.id);

    venues.push({
      id: b.id,
      name: b.name ?? "Unknown",
      rating: typeof b.rating === "number" ? b.rating : 0,
      reviewCount: typeof b.review_count === "number" ? b.review_count : 0,
      price: b.price ?? null,
      zipCode,
      city: b.location?.city ?? "",
      categories: Array.isArray(b.categories)
        ? b.categories.map((c) => c?.title ?? "").filter(Boolean).join(", ")
        : "",
    });
  }

  // Anything dropped between raw and clean: duplicates plus zip-less records.
  return { venues, rawCount, duplicatesRemoved: rawCount - venues.length };
}

export type Ranking = {
  recommendations: Venue[];
  basis: "review_count" | "rating";
};

/**
 * Returns top venue recommendations based on party size.
 *
 * Port of recommend_dining(). Large groups (6+) sort by review_count, which
 * stands in as a capacity proxy — a 2,000-review restaurant almost certainly
 * has the floor space and staffing to seat eight, where a beloved 40-seat
 * room with a 4.9 rating does not. Small parties just sort by rating.
 */
export function recommendDining(
  venues: Venue[],
  partySize: number,
  cuisine?: string,
  limit = 5
): Ranking {
  let subset = venues;

  if (cuisine) {
    const filtered = subset.filter((v) =>
      v.categories.toLowerCase().includes(cuisine.toLowerCase())
    );
    // Yelp's category titles don't always contain the search term (a "sushi"
    // search returns venues categorized "Japanese"), so an empty filter falls
    // back to the unfiltered set rather than showing the user nothing.
    if (filtered.length > 0) subset = filtered;
  }

  const isLargeGroup = partySize >= LARGE_GROUP_THRESHOLD;
  const sorted = [...subset].sort((a, b) =>
    isLargeGroup ? b.reviewCount - a.reviewCount : b.rating - a.rating
  );

  return {
    recommendations: sorted.slice(0, limit),
    basis: isLargeGroup ? "review_count" : "rating",
  };
}

/** Venue count per zip — drives the scarcity bar chart. */
export function countByZip(venues: Venue[]): ZipCount[] {
  const counts = new Map<string, number>();
  for (const v of venues) {
    counts.set(v.zipCode, (counts.get(v.zipCode) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([zipCode, count]) => ({ zipCode, count }))
    .sort((a, b) => a.zipCode.localeCompare(b.zipCode));
}
