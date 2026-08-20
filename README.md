# ResPredict — Web

A browser GUI for [ResPredict](https://github.com/Tristan-Lowe/ResPredict), originally a
Python CLI. Same pipeline — ingest, clean, recommend, analyze — with the interactive
prompts replaced by a form and the matplotlib PNGs replaced by live SVG charts.

## What it does

Aggregates restaurant availability across zip codes, deduplicates the intake, ranks
venues against your party size, and recommends the least-competitive time to book.

| Stage | CLI function | Web equivalent |
|---|---|---|
| Ingest | `get_restaurant_data()` | `lib/yelp.ts` — zips fetched concurrently rather than in a serial loop |
| Clean | `process_to_dataframe()` | `lib/pipeline.ts` → `cleanVenues()` — dedupe by business ID, drop zip-less records |
| Recommend | `recommend_dining()` | `lib/pipeline.ts` → `recommendDining()` |
| Time advice | `suggest_optimal_time()` | `lib/demand.ts` → `suggestOptimalTime()` |
| Charts | `visualize_*()` (matplotlib → PNG) | `components/charts/*` — hand-rolled SVG with hover tooltips |

The ranking heuristic is unchanged: parties of **6+** sort by review volume, which stands
in as a capacity proxy, because a 2,000-review room can seat eight where a beloved
40-seat one cannot. Smaller parties sort by rating. The booking threshold tightens the
same way — 80% occupancy for large groups, 90% for small ones.

## Demo mode vs. live mode

The app switches source automatically based on whether `YELP_API_KEY` is set:

- **No key → demo mode.** Serves a bundled sample dataset (`lib/sample-data.ts`) of
  **fictional** venues across five San Jose zip codes. Nothing here describes a real
  business. The app is fully functional in this mode.
- **Key set → live mode.** Queries the Yelp Fusion API. A badge in the header shows
  which mode produced the numbers.

Both paths run through the same cleaning and ranking code, so behavior is identical.

### Enabling live Yelp data

Get a free key at <https://www.yelp.com/developers/v3/manage_app>, then:

```bash
# local
echo "YELP_API_KEY=your_key_here" > .env.local

# production
vercel env add YELP_API_KEY production
```

Redeploy after adding it in production. The key is only ever read server-side inside the
API route — it is never exposed to the browser.

## Running locally

```bash
npm install
npm run dev     # http://localhost:3000
```

## Stack

Next.js (App Router) · TypeScript · React · no chart library, no CSS framework — the
charts are hand-drawn SVG so the mark specs are exact, and the styling is plain CSS
custom properties with light/dark support.

## Notes

Time-slot demand is simulated, exactly as in the original — it stands in for a live
reservations API such as OpenTable or Resy. The venue data is real when a Yelp key is
configured; the demand curve is not, in either mode.
