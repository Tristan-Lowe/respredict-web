import type { Cuisine } from "./types";

/**
 * Demo dataset — used when no YELP_API_KEY is configured.
 *
 * These venues are FICTIONAL. Names, ratings and review counts are invented so
 * that nothing here misrepresents a real business. The shape, distribution and
 * zip-level density are modelled on what a real Yelp Fusion search over San
 * Jose returns, so the pipeline, the ranking heuristic and both charts behave
 * exactly as they do on live data.
 *
 * Zip density is deliberately uneven — 95110 is the sparse one, which is what
 * makes the scarcity chart say something rather than draw a flat line.
 */

/** [name, rating, reviewCount, price, zip, extraCategory] */
type Row = [string, number, number, string, string, string];

const TABLE: Record<Cuisine, Row[]> = {
  sushi: [
    ["Kaisen Bar & Omakase", 4.6, 1842, "$$$", "95113", "Japanese"],
    ["Aoi Sushi House", 4.4, 1203, "$$", "95113", "Japanese"],
    ["Blue Fin Rotary", 4.1, 2310, "$$", "95112", "Conveyor Belt Sushi"],
    ["Nori & Rice", 4.5, 664, "$$", "95126", "Japanese"],
    ["The Hand Roll Counter", 4.7, 391, "$$$", "95128", "Japanese"],
    ["Sakura Grove", 4.0, 1587, "$$", "95128", "Asian Fusion"],
    ["Tidepool Sushi Co.", 4.3, 908, "$$", "95112", "Seafood"],
    ["Midori Nightly", 4.2, 1466, "$$$", "95113", "Izakaya"],
    ["Sushi Almaden", 3.9, 512, "$$", "95110", "Japanese"],
    ["Yuzu & Salt", 4.8, 247, "$$$$", "95126", "Omakase"],
    ["Riverbend Sashimi", 4.1, 1102, "$$", "95128", "Japanese"],
    ["Golden Roll Express", 3.8, 734, "$", "95112", "Fast Food"],
    ["Ozeki Table", 4.5, 1955, "$$$", "95113", "Japanese"],
    ["Hokkaido Willow", 4.3, 588, "$$", "95126", "Japanese"],
  ],
  italian: [
    ["Trattoria Vialetto", 4.5, 2204, "$$$", "95113", "Italian"],
    ["Nonna's Corner Kitchen", 4.6, 1671, "$$", "95126", "Italian"],
    ["Forno Rosso Pizzeria", 4.3, 2890, "$$", "95112", "Pizza"],
    ["Il Giardino di Pietro", 4.4, 1338, "$$$", "95128", "Italian"],
    ["Basil & Bone", 4.2, 977, "$$", "95113", "Italian"],
    ["Pasta Meridiana", 4.0, 1425, "$$", "95112", "Italian"],
    ["Cantina Ligure", 4.7, 604, "$$$$", "95126", "Italian"],
    ["The Olive Press Room", 4.1, 1810, "$$", "95128", "Mediterranean"],
    ["Salumeria Nine", 4.5, 388, "$$", "95113", "Delis"],
    ["Osteria Del Parco", 4.4, 2456, "$$$", "95128", "Italian"],
    ["Marcella's Red Sauce", 3.9, 1093, "$", "95110", "Italian"],
    ["Fiorella Wine Room", 4.6, 812, "$$$", "95126", "Wine Bars"],
    ["Piazza Alto", 4.2, 1544, "$$", "95112", "Pizza"],
    ["Ravioli & Co.", 4.3, 699, "$$", "95113", "Italian"],
    ["Terrazza Nord", 4.0, 1247, "$$$", "95128", "Italian"],
  ],
  american: [
    ["The Ironworks Tavern", 4.3, 3120, "$$", "95113", "American"],
    ["Bridgehouse Grill", 4.1, 2674, "$$", "95112", "American"],
    ["Copper Kettle Diner", 4.4, 1198, "$", "95126", "Diners"],
    ["Ninth Street Chophouse", 4.6, 2015, "$$$$", "95113", "Steakhouses"],
    ["Mill & Anvil", 4.2, 1783, "$$", "95128", "Gastropub"],
    ["Harvest Table Kitchen", 4.5, 941, "$$$", "95126", "New American"],
    ["The Burger Depot", 4.0, 3402, "$", "95112", "Burgers"],
    ["Alameda Public House", 4.3, 1620, "$$", "95126", "Pubs"],
    ["Smokestack BBQ Hall", 4.4, 2288, "$$", "95110", "Barbeque"],
    ["Lantern Room", 4.7, 566, "$$$$", "95113", "New American"],
    ["Riverside Brunch Club", 4.2, 1355, "$$", "95128", "Breakfast & Brunch"],
    ["Foundry Bar & Kitchen", 4.1, 2790, "$$", "95113", "American"],
    ["The Corner Counter", 3.9, 878, "$", "95110", "Sandwiches"],
    ["Oakfield Supper", 4.5, 1444, "$$$", "95128", "New American"],
    ["Station 12 Grill", 4.0, 1966, "$$", "95112", "American"],
  ],
  mexican: [
    ["Taqueria La Cumbre Roja", 4.5, 3810, "$", "95112", "Mexican"],
    ["Casa Verde Cocina", 4.4, 1922, "$$", "95113", "Mexican"],
    ["El Farolito Nuevo", 4.2, 2745, "$", "95110", "Tacos"],
    ["Mariscos del Valle", 4.6, 1187, "$$", "95126", "Seafood"],
    ["Agave & Ash", 4.7, 834, "$$$", "95113", "Mexican"],
    ["Birrieria Santa Rosa", 4.3, 2260, "$", "95112", "Mexican"],
    ["La Placita Grill", 4.1, 1503, "$$", "95128", "Mexican"],
    ["Cocina Abuela", 4.5, 977, "$$", "95126", "Mexican"],
    ["Tortilleria Sol", 4.0, 1341, "$", "95110", "Mexican"],
    ["Cantina Ochenta", 4.4, 1688, "$$$", "95128", "Cocktail Bars"],
    ["Los Compadres Grill", 4.2, 2411, "$$", "95112", "Mexican"],
    ["Baja Coast Kitchen", 4.3, 745, "$$", "95126", "Mexican"],
    ["Pueblo Nine", 3.9, 1092, "$", "95113", "Mexican"],
    ["Maiz & Lima", 4.6, 512, "$$$", "95128", "Latin American"],
  ],
  chinese: [
    ["Golden Pavilion Dim Sum", 4.3, 2870, "$$", "95112", "Dim Sum"],
    ["Sichuan Ember", 4.6, 1734, "$$", "95113", "Szechuan"],
    ["Jade Lantern House", 4.1, 2145, "$$", "95128", "Chinese"],
    ["Noodle Alley No. 4", 4.4, 1288, "$", "95112", "Noodles"],
    ["Peking Court", 4.5, 1611, "$$$", "95126", "Chinese"],
    ["Bamboo Terrace", 4.0, 1954, "$$", "95113", "Cantonese"],
    ["Hunan Fireside", 4.2, 866, "$$", "95128", "Hunan"],
    ["Dumpling Society", 4.7, 1425, "$$", "95126", "Dumplings"],
    ["Lotus Gate Kitchen", 3.9, 733, "$", "95110", "Chinese"],
    ["Shanghai Nine Bridges", 4.4, 2033, "$$", "95113", "Shanghainese"],
    ["Wok & Clay", 4.3, 599, "$$", "95126", "Chinese"],
    ["Imperial Harbor", 4.1, 2588, "$$$", "95128", "Seafood"],
    ["Hot Pot Union", 4.5, 1877, "$$$", "95112", "Hot Pot"],
    ["Canton Row", 4.0, 944, "$$", "95110", "Cantonese"],
  ],
  indian: [
    ["Saffron Clay Oven", 4.5, 1966, "$$", "95113", "Indian"],
    ["Chettinad House", 4.6, 1122, "$$", "95126", "South Indian"],
    ["Turmeric & Tamarind", 4.3, 1588, "$$", "95112", "Indian"],
    ["Delhi Street Table", 4.2, 2340, "$", "95112", "Street Vendors"],
    ["Malabar Coast Kitchen", 4.7, 704, "$$$", "95128", "Indian"],
    ["Tandoor Nine", 4.1, 1815, "$$", "95113", "Indian"],
    ["Dosa & Filter Coffee", 4.4, 1290, "$", "95126", "South Indian"],
    ["Punjab Grill House", 4.0, 2077, "$$", "95128", "Indian"],
    ["Kashmir Garden", 4.3, 655, "$$$", "95126", "Indian"],
    ["Biryani Junction", 4.5, 2612, "$$", "95112", "Indian"],
    ["Curry Leaf Commons", 3.9, 833, "$", "95110", "Indian"],
    ["Bombay Rooftop", 4.6, 1401, "$$$", "95113", "Indian"],
    ["Spice Route Cafe", 4.2, 977, "$$", "95128", "Indian"],
  ],
  thai: [
    ["Bangkok Riverside", 4.4, 2188, "$$", "95113", "Thai"],
    ["Lemongrass & Chili", 4.6, 1355, "$$", "95126", "Thai"],
    ["Thai Basil Corner", 4.2, 1877, "$", "95112", "Thai"],
    ["Golden Elephant House", 4.1, 2455, "$$", "95128", "Thai"],
    ["Isaan Street Grill", 4.7, 812, "$$", "95113", "Thai"],
    ["Coconut Bay Kitchen", 4.3, 1044, "$$", "95126", "Thai"],
    ["Pad See Ew Society", 4.0, 1633, "$", "95112", "Noodles"],
    ["Chiang Mai Terrace", 4.5, 1290, "$$$", "95128", "Thai"],
    ["Sticky Rice Room", 4.2, 588, "$$", "95126", "Thai"],
    ["Bua Thai Nine", 3.9, 921, "$", "95110", "Thai"],
    ["Tom Yum House", 4.4, 1766, "$$", "95113", "Thai"],
    ["Siam Orchid", 4.1, 1198, "$$", "95128", "Thai"],
    ["Night Market Thai", 4.6, 2011, "$$", "95112", "Thai"],
  ],
};

/** Every zip the demo dataset covers. */
export const SAMPLE_ZIPS = ["95110", "95112", "95113", "95126", "95128"];

const PRICE_TO_TIER: Record<string, string> = { $: "1", $$: "2", $$$: "3", $$$$: "4" };

/**
 * Returns demo records in raw Yelp shape so they flow through the exact same
 * `cleanVenues()` path as live results — one code path, two data sources.
 */
export function sampleSearch(zips: string[], cuisine: Cuisine, price: string | null) {
  const wanted = new Set(zips);
  const rows = TABLE[cuisine] ?? [];

  return rows
    .filter(([, , , p, zip]) => {
      if (!wanted.has(zip)) return false;
      if (price && PRICE_TO_TIER[p] !== price) return false;
      return true;
    })
    .map(([name, rating, reviewCount, p, zip, extra]) => ({
      // Stable synthetic id so the dedupe step has something real to key on.
      id: `demo-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name,
      rating,
      review_count: reviewCount,
      price: p,
      location: { zip_code: zip, city: "San Jose" },
      categories: [{ title: capitalize(cuisine) }, { title: extra }],
    }));
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
