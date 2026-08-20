import type { Cuisine, DemandPoint, TimeAdvice, TimeWindow } from "./types";

/**
 * Simulated time-slot scarcity data (0.0 = open, 1.0 = fully booked).
 * Stands in for a real reservations API (e.g. OpenTable, Resy).
 *
 * Copied verbatim from PEAK_DEMAND_SIMULATION in respredict.py.
 */
export const PEAK_DEMAND_SIMULATION: Record<Cuisine, Record<string, number>> = {
  sushi: { "12:00": 0.85, "13:00": 0.9, "18:00": 0.95, "19:00": 0.98, "20:00": 0.92 },
  italian: { "12:00": 0.6, "13:00": 0.75, "18:00": 0.88, "19:00": 0.95, "20:00": 0.97 },
  american: { "11:00": 0.7, "12:00": 0.8, "13:00": 0.85, "18:00": 0.78, "19:00": 0.83 },
  mexican: { "12:00": 0.65, "13:00": 0.7, "18:00": 0.8, "19:00": 0.88, "20:00": 0.9 },
  chinese: { "12:00": 0.72, "13:00": 0.78, "18:00": 0.85, "19:00": 0.9, "20:00": 0.88 },
  indian: { "12:00": 0.55, "13:00": 0.65, "18:00": 0.82, "19:00": 0.89, "20:00": 0.91 },
  thai: { "12:00": 0.6, "13:00": 0.68, "18:00": 0.8, "19:00": 0.87, "20:00": 0.85 },
};

export const SUPPORTED_CUISINES = Object.keys(PEAK_DEMAND_SIMULATION).sort() as Cuisine[];

export const PRICE_LABELS: Record<string, string> = {
  "1": "$",
  "2": "$$",
  "3": "$$$",
  "4": "$$$$",
};

const LUNCH_HOURS = new Set(["11:00", "12:00", "13:00", "14:00"]);
const DINNER_HOURS = new Set(["17:00", "18:00", "19:00", "20:00", "21:00"]);

/** Party sizes at or above this get the stricter availability threshold. */
export const LARGE_GROUP_THRESHOLD = 6;

function windowFilter(
  data: Record<string, number>,
  timeWindow: TimeWindow
): Record<string, number> {
  if (timeWindow === "lunch") {
    return Object.fromEntries(Object.entries(data).filter(([t]) => LUNCH_HOURS.has(t)));
  }
  if (timeWindow === "dinner") {
    return Object.fromEntries(Object.entries(data).filter(([t]) => DINNER_HOURS.has(t)));
  }
  return data;
}

/**
 * The demand curve for one cuisine, restricted to the chosen dining window.
 * Drives the peak-demand chart (the matplotlib line plot in the original).
 */
export function demandCurve(cuisine: Cuisine, timeWindow: TimeWindow): DemandPoint[] {
  const data = windowFilter(PEAK_DEMAND_SIMULATION[cuisine] ?? {}, timeWindow);
  return Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([time, score]) => ({ time, occupancy: score * 100 }));
}

/**
 * Recommends the least-competitive reservation time for a given cuisine.
 *
 * Port of suggest_optimal_time(). Large groups (6+) demand more slack, so they
 * get a 0.80 threshold instead of 0.90 — a slot that's fine for two is already
 * unbookable for eight.
 */
export function suggestOptimalTime(
  cuisine: Cuisine,
  partySize: number,
  timeWindow: TimeWindow
): TimeAdvice | null {
  const data = windowFilter(PEAK_DEMAND_SIMULATION[cuisine] ?? {}, timeWindow);
  const entries = Object.entries(data);
  if (entries.length === 0) return null;

  const threshold = partySize >= LARGE_GROUP_THRESHOLD ? 0.8 : 0.9;
  const available = entries.filter(([, score]) => score < threshold);

  if (available.length === 0) {
    const [time, score] = entries.reduce((a, b) => (a[1] <= b[1] ? a : b));
    return {
      time,
      occupancy: score * 100,
      saturated: true,
      message:
        `Every slot is in high demand for ${cuisine} at a party of ${partySize}. ` +
        `${time} is the least competitive at ${Math.round(score * 100)}% booked — ` +
        `book well in advance.`,
    };
  }

  const [time, score] = available.reduce((a, b) => (a[1] <= b[1] ? a : b));
  return {
    time,
    occupancy: score * 100,
    saturated: false,
    message:
      `Book ${time} for a party of ${partySize} — ` +
      `${Math.round(score * 100)}% occupancy leaves real availability.`,
  };
}
