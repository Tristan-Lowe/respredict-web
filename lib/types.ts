/**
 * Shared types for the ResPredict pipeline.
 *
 * A `Venue` is one row of the cleaned DataFrame produced by
 * `process_to_dataframe()` in the original respredict.py — same columns,
 * camelCased. Keeping the shape identical means the demo path and the live
 * Yelp path feed the exact same downstream code.
 */
export type Venue = {
  id: string;
  name: string;
  rating: number;
  reviewCount: number;
  price: string | null;
  zipCode: string;
  city: string;
  categories: string;
};

export type Cuisine =
  | "american"
  | "chinese"
  | "indian"
  | "italian"
  | "mexican"
  | "sushi"
  | "thai";

export type TimeWindow = "all" | "lunch" | "dinner";

export type SearchParams = {
  zips: string[];
  cuisine: Cuisine;
  partySize: number;
  price: string | null;
  timeWindow: TimeWindow;
};

export type DemandPoint = {
  time: string;
  /** Occupancy as a percentage, 0–100. */
  occupancy: number;
};

export type ZipCount = {
  zipCode: string;
  count: number;
};

export type TimeAdvice = {
  /** Recommended slot, or the least-competitive one if everything is saturated. */
  time: string;
  occupancy: number;
  /** True when no slot cleared the party-size threshold. */
  saturated: boolean;
  message: string;
};

export type SearchResponse = {
  /** "live" when a Yelp key was configured, "demo" when running on sample data. */
  mode: "live" | "demo";
  params: SearchParams;
  /** Raw record count before dedupe — the "100+ venues ingested" number. */
  rawCount: number;
  /** Records dropped by the dedupe step. */
  duplicatesRemoved: number;
  venues: Venue[];
  recommendations: Venue[];
  /** Explains why recommendations are ordered the way they are. */
  rankingBasis: "review_count" | "rating";
  timeAdvice: TimeAdvice | null;
  demandCurve: DemandPoint[];
  zipCounts: ZipCount[];
  /** Non-fatal problems worth surfacing (bad zip, Yelp error, etc.). */
  notices: string[];
};
