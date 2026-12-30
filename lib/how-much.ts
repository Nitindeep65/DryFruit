/**
 * How much dry fruit some people need, and which packs of the shop cost least for it. The front page and
 * /dry-fruit-calculator use it. The portions are our rule of thumb and the same as in the articles
 * dry-fruits-per-wedding-guest and pieces-in-100-g-of-dry-fruits: change them together.
 */
export const PLANS = [
  { id: "evening", label: "One evening", each: 30, times: 1, spare: 0, portion: "a handful each" },
  { id: "week", label: "A week", each: 30, times: 7, spare: 0, portion: "a handful a day" },
  { id: "month", label: "A month", each: 30, times: 30, spare: 0, portion: "a handful a day" },
  { id: "wedding", label: "A wedding", each: 20, times: 1, spare: 10, portion: "bowls on the table" },
  { id: "gifts", label: "Small gifts", each: 100, times: 1, spare: 10, portion: "a small pack each" },
] as const;
export type Plan = (typeof PLANS)[number];

export const MOST_PEOPLE = 2000;
/** 2000 as "2,000". */
export const withComma = (people: number) => people.toLocaleString("en-IN");
/** From here on the shop agrees on a price first, as for gift boxes. */
export const LARGE_ORDER = 10_000;

/** Grams for all of them together, rounded up to 10 g. */
export const gramsFor = (people: number, { each, times, spare }: Pick<Plan, "each" | "times" | "spare">) =>
  Math.ceil((people * each * times * (100 + spare)) / 1000) * 10;

/** "180 g", "1.26 kg" */
export const amount = (grams: number) => (grams < 1000 ? `${grams} g` : `${(grams / 1000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} kg`);

/** The sum in words: "6 people × 30 g × 7 days". */
export const sumOf = (people: number, { each, times, spare }: Plan) =>
  [`${withComma(people)} ${people === 1 ? "person" : "people"}`, `${each} g`, times > 1 && `${times} days`].filter(Boolean).join(" × ") + (spare ? ` + ${spare}% spare` : "");

export type Pack = { grams: number; price: number };
export type Chosen<P extends Pack> = { pack: P; count: number }[];

/** The packs that give at least this much for the least money. Of two ways that cost the same, the one with fewer packs. */
export function cheapestPacks<P extends Pack>(grams: number, packs: P[]): Chosen<P> {
  const unit = packs.reduce((all, pack) => divisor(all, pack.grams), 0);
  if (!unit || grams <= 0) return [];
  // best[n] is the cheapest way to reach n units, and the pack that was taken last.
  const best: { price: number; count: number; last?: P }[] = [{ price: 0, count: 0 }];
  for (let units = 1; units <= Math.ceil(grams / unit); units++) {
    best[units] = packs
      .map((pack) => {
        const before = best[Math.max(0, units - pack.grams / unit)];
        return { price: before.price + pack.price, count: before.count + 1, last: pack };
      })
      .reduce((a, b) => (b.price < a.price || (b.price === a.price && b.count < a.count) ? b : a));
  }
  const taken = new Map<P, number>();
  for (let units = best.length - 1; units > 0; ) {
    const pack = best[units].last!;
    taken.set(pack, (taken.get(pack) ?? 0) + 1);
    units = Math.max(0, units - pack.grams / unit);
  }
  return [...taken].map(([pack, count]) => ({ pack, count })).sort((a, b) => b.pack.grams - a.pack.grams);
}

const divisor = (a: number, b: number): number => (b === 0 ? a : divisor(b, a % b));

/**
 * How many foods suit an amount, before the shopper chooses: two, because one alone is dull, and more only
 * while a small pack of each is not much more than what is needed. `smallest` holds the grams of those packs.
 */
export function foodsThatFit(grams: number, smallest: number[]) {
  let count = Math.min(2, smallest.length);
  const together = (foods: number) => smallest.slice(0, foods).reduce((sum, each) => sum + each, 0);
  while (count < smallest.length && together(count + 1) <= grams * 1.25) count++;
  return count;
}

/**
 * Shares an amount among foods, in whole packs: at least one of each, then more of whatever there is
 * least of. So 180 g with two foods is one small pack of each, and not two half-empty bags of both.
 */
export function shareAmong<P extends Pack>(grams: number, foods: P[][]): Chosen<P>[] {
  const smallest = foods.map((packs) => Math.min(...packs.map((pack) => pack.grams)));
  const amounts = [...smallest];
  while (foods.length > 0 && amounts.reduce((sum, each) => sum + each, 0) < grams) {
    const least = amounts.indexOf(Math.min(...amounts));
    amounts[least] += smallest[least];
  }
  return foods.map((packs, index) => cheapestPacks(amounts[index], packs));
}
