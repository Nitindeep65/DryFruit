import type { Product } from "./data";

/** The parts of the paper landscape (components/home/journey-scene.tsx) and the places in each where a sign can stand. */
const REGIONS: { is: RegExp; spots: number[] }[] = [
  { is: /ladakh|leh|kargil/i, spots: [2265, 2560] },
  { is: /rajasthan|gujarat|kutch|\biran\b|\bbam\b|desert/i, spots: [3340, 3650] },
  { is: /goa|kerala|kollam|konkan|karnataka|andhra/i, spots: [4245, 4590] },
  { is: /kashmir|budgam|shopian|kulgam|pulwama|anantnag|baramulla|kupwara/i, spots: [430, 850, 1300, 1660] },
];

export interface Stop { product: Product; x: number; place: string }

/** The products that name a place we can show, from the valley to the sea. */
export function stopsOf(products: Product[]): Stop[] {
  const stops: Stop[] = [];
  for (const product of products) {
    const region = product.origin && REGIONS.find(({ is }) => is.test(product.origin));
    const x = region && region.spots.find((spot) => !stops.some((stop) => stop.x === spot));
    if (x) stops.push({ product, x, place: product.origin.replace(/, (Jammu|Kashmir|Ladakh|India|Iran)\b.*$/, "") });
  }
  return stops.sort((a, b) => a.x - b.x);
}

/**
 * How the way is shared out over the page: each part gets a fixed piece, so that nothing rushes by, and
 * more when it is longer. `ends` says at which part of the whole way each stop is reached, 0 to 1.
 */
export function wayBetween(stops: { x: number }[]) {
  const parts = stops.slice(1).map(({ x }, i) => 0.55 + (x - stops[i].x) / 1500);
  const whole = parts.reduce((sum, part) => sum + part, 0) || 1;
  let sum = 0;
  return { length: whole, ends: [0, ...parts.map((part) => (sum += part) / whole)] };
}

/** Where the middle of the screen is after `done` (0 to 1) of the way. It leaves and arrives gently and rests at each stop. */
export function cameraAt(done: number, stops: { x: number }[], ends: number[]) {
  const last = stops.length - 1;
  const from = Math.min(last - 1, Math.max(0, ends.findLastIndex((end) => end <= done)));
  if (last < 1) return { x: stops[0].x, nearest: 0 };
  const part = Math.min(1, Math.max(0, ((done - ends[from]) / (ends[from + 1] - ends[from]) - 0.14) / 0.72));
  const gentle = part * part * (3 - 2 * part);
  return { x: stops[from].x + (stops[from + 1].x - stops[from].x) * gentle, nearest: part < 0.5 ? from : from + 1 };
}
