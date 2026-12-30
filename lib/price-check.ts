import { rupees } from "./format";

type Pack = { weight: number; weightUnit: string; price: number };

/**
 * What online shops in India asked for 100 g, from the cheapest to the dearest found on
 * 30 December 2026. Only to notice a slip of the finger or a price that nobody would believe:
 * what a pack costs is the owner's decision.
 */
const SEEN: [food: RegExp, low: number, high: number][] = [
  [/mamra/, 150, 320],
  [/walnut|akhrot/, 90, 290],
  [/cashew|kaju/, 90, 140],
  [/medjool/, 140, 490],
];

const FAR_APART = 2.5;

/** How often 100 g fit into the pack, or null for what is not sold by weight. Not rounded, unlike pricePer100g(). */
const hundreds = ({ weight, weightUnit }: Pack) => (weight > 0 && weightUnit === "g" ? weight / 100 : weight > 0 && weightUnit === "kg" ? weight * 10 : null);

const whole = (price: number) => rupees(Math.round(price));

/** 449 for 437, 1,099 for 1,120: the way prices are written on a shelf. */
const shelfPrice = (price: number) => Math.max(Math.round(price / 50) * 50 - 1, 49);

/**
 * Says why a price looks wrong, or null when it looks fine. `packs` are all packs of the product, with
 * this one. `suggestion` fits the price of the other packs. Prices in rupees.
 */
export function priceDoubt(name: string, pack: Pack, packs: Pack[]): { text: string; suggestion?: number } | null {
  const size = hundreds(pack);
  if (size === null || !(pack.price > 0)) return null;
  const here = pack.price / size;
  const [, low, high] = SEEN.find(([food]) => food.test(name.toLowerCase())) ?? [];
  const isUsual = (per100: number) => low !== undefined && high !== undefined && per100 >= low * 0.95 && per100 <= high * 1.05;
  if (isUsual(here)) return null;

  const others = packs.filter((other) => other !== pack && other.price > 0).flatMap((other) => (hundreds(other) ? other.price / hundreds(other)! : []));
  const far = others.filter((other) => Math.max(here, other) > Math.min(here, other) * FAR_APART);
  if (far.length > 0) {
    const right = far.find(isUsual);
    return {
      text: `100 g cost ${whole(here)} in this pack and ${whole(right ?? far[0])} in another one.`,
      // A small pack costs a little more for the same weight.
      ...(right && { suggestion: shelfPrice(size * right * 1.05) }),
    };
  }
  if (low === undefined || high === undefined) return here < 10 ? { text: `100 g cost only ${whole(here)}.` } : null;
  return { text: `Other online shops ask ${whole(size * low)} to ${whole(size * high)} for this size.` };
}

/** The same, but a price that the owner has confirmed is in no doubt, and says nothing about the other packs either. */
export const openDoubt = <P extends Pack>(name: string, pack: P, packs: P[], isMeant: (pack: P) => boolean) =>
  isMeant(pack) ? null : priceDoubt(name, pack, packs.filter((other) => !isMeant(other)));

/** The packs with a price that looks wrong. `meant` has the confirmed prices by stock code. */
export const oddPacks = <P extends Pack & { sku: string }>(name: string, packs: P[], meant: Record<string, number>) =>
  packs.filter((pack) => openDoubt(name, pack, packs, ({ sku, price }) => meant[sku] === price));

/** What is wrong with the pack sizes that the browser sent, or null. Without this, a typing error could store a price of nothing. */
export function packProblem(packs: unknown): string | null {
  if (packs === undefined) return null;
  if (!Array.isArray(packs)) return "The pack sizes could not be read.";
  const isAbove = (value: unknown, least: number) => Number.isFinite(Number(value)) && Number(value) >= least;
  if (!packs.every((pack) => pack && typeof pack === "object" && isAbove(pack.price, 1))) return "Every pack needs a price of at least ₹1.";
  if (!packs.every((pack) => isAbove(pack.weight, 1))) return "Every pack needs a weight.";
  return null;
}
