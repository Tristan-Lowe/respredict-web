const SEARCH_URL = "https://api.yelp.com/v3/businesses/search";

export type YelpFetchResult = {
  businesses: unknown[];
  notices: string[];
};

/**
 * Fetches restaurant data from the Yelp Fusion API for each zip code.
 *
 * Port of get_restaurant_data(), with the loop from __main__ folded in. Zips
 * are fetched concurrently rather than serially — the original's sequential
 * loop is fine in a terminal but would blow past a serverless timeout on a
 * ten-zip search.
 *
 * A failure on one zip is a notice, not an error: partial results still
 * produce a useful scarcity comparison across the zips that did resolve.
 */
export async function fetchYelpVenues(
  apiKey: string,
  zips: string[],
  cuisine: string,
  price: string | null
): Promise<YelpFetchResult> {
  const notices: string[] = [];

  const results = await Promise.all(
    zips.map(async (zip) => {
      const params = new URLSearchParams({
        location: zip,
        term: `${cuisine} restaurant`,
        limit: "50",
        offset: "0",
      });
      if (price) params.set("price", price);

      try {
        const res = await fetch(`${SEARCH_URL}?${params}`, {
          headers: { Authorization: `Bearer ${apiKey}` },
          // Yelp results shift slowly; a short cache keeps repeat searches
          // off the rate limit without going stale in a session.
          next: { revalidate: 300 },
        });

        if (!res.ok) {
          let detail = `HTTP ${res.status}`;
          try {
            const body = await res.json();
            detail = body?.error?.description ?? detail;
          } catch {
            // Non-JSON error body — the status code is all we get.
          }
          notices.push(`Zip ${zip}: ${detail}`);
          return [];
        }

        const body = await res.json();
        return Array.isArray(body?.businesses) ? body.businesses : [];
      } catch (err) {
        notices.push(
          `Zip ${zip}: ${err instanceof Error ? err.message : "request failed"}`
        );
        return [];
      }
    })
  );

  return { businesses: results.flat(), notices };
}
