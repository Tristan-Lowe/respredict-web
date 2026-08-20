import { NextResponse } from "next/server";
import { demandCurve, suggestOptimalTime, SUPPORTED_CUISINES } from "@/lib/demand";
import { cleanVenues, countByZip, recommendDining } from "@/lib/pipeline";
import { SAMPLE_ZIPS, sampleSearch } from "@/lib/sample-data";
import type { Cuisine, SearchResponse, TimeWindow } from "@/lib/types";
import { fetchYelpVenues } from "@/lib/yelp";

const TIME_WINDOWS: TimeWindow[] = ["all", "lunch", "dinner"];
const MAX_ZIPS = 12;

/**
 * Runs the full ResPredict pipeline: ingest -> clean -> recommend -> analyse.
 *
 * Source selection is automatic. With YELP_API_KEY set the route hits Yelp
 * Fusion; without it, it serves the bundled demo dataset. Both paths converge
 * on the same cleaning and ranking code, so the app is never broken — it just
 * reports which mode produced the numbers.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }

  const parsed = parseParams(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const { zips, cuisine, partySize, price, timeWindow } = parsed;

  const apiKey = process.env.YELP_API_KEY;
  const notices: string[] = [];
  let raw: unknown[];
  let mode: "live" | "demo";

  if (apiKey) {
    mode = "live";
    const result = await fetchYelpVenues(apiKey, zips, cuisine, price);
    raw = result.businesses;
    notices.push(...result.notices);
  } else {
    mode = "demo";
    raw = sampleSearch(zips, cuisine, price);
    const uncovered = zips.filter((z) => !SAMPLE_ZIPS.includes(z));
    if (uncovered.length > 0) {
      notices.push(
        `Demo mode covers San Jose zips ${SAMPLE_ZIPS.join(", ")} only — ` +
          `no sample data for ${uncovered.join(", ")}.`
      );
    }
  }

  const { venues, rawCount, duplicatesRemoved } = cleanVenues(raw as never[]);
  const { recommendations, basis } = recommendDining(venues, partySize, cuisine);

  const response: SearchResponse = {
    mode,
    params: { zips, cuisine, partySize, price, timeWindow },
    rawCount,
    duplicatesRemoved,
    venues,
    recommendations,
    rankingBasis: basis,
    timeAdvice: suggestOptimalTime(cuisine, partySize, timeWindow),
    demandCurve: demandCurve(cuisine, timeWindow),
    zipCounts: countByZip(venues),
    notices,
  };

  return NextResponse.json(response);
}

type ParsedParams = {
  zips: string[];
  cuisine: Cuisine;
  partySize: number;
  price: string | null;
  timeWindow: TimeWindow;
};

/**
 * Server-side revalidation of everything get_user_inputs() validated at the
 * CLI prompt. The browser form enforces the same rules, but the endpoint is
 * public — it cannot trust that.
 */
function parseParams(body: unknown): ParsedParams | { error: string } {
  if (typeof body !== "object" || body === null) {
    return { error: "Expected a JSON object." };
  }
  const b = body as Record<string, unknown>;

  const rawZips = Array.isArray(b.zips) ? b.zips : [];
  const zips = [
    ...new Set(
      rawZips
        .filter((z): z is string => typeof z === "string")
        .map((z) => z.trim())
        .filter(Boolean)
    ),
  ];
  if (zips.length === 0) {
    return { error: "Enter at least one zip code." };
  }
  if (!zips.every((z) => /^\d{5}$/.test(z))) {
    return { error: "Zip codes must be 5 digits." };
  }
  if (zips.length > MAX_ZIPS) {
    return { error: `Search is capped at ${MAX_ZIPS} zip codes per run.` };
  }

  const cuisine = String(b.cuisine ?? "american").toLowerCase() as Cuisine;
  if (!SUPPORTED_CUISINES.includes(cuisine)) {
    return { error: `Unsupported cuisine. Choose one of: ${SUPPORTED_CUISINES.join(", ")}.` };
  }

  const partySize = Number(b.partySize);
  if (!Number.isInteger(partySize) || partySize < 1 || partySize > 100) {
    return { error: "Party size must be a whole number between 1 and 100." };
  }

  const rawPrice = b.price == null || b.price === "" ? null : String(b.price);
  if (rawPrice !== null && !["1", "2", "3", "4"].includes(rawPrice)) {
    return { error: "Price filter must be 1, 2, 3 or 4." };
  }

  const timeWindow = String(b.timeWindow ?? "all") as TimeWindow;
  if (!TIME_WINDOWS.includes(timeWindow)) {
    return { error: "Dining window must be all, lunch or dinner." };
  }

  return { zips, cuisine, partySize, price: rawPrice, timeWindow };
}
