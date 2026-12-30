/**
 * One food can stand in the shop under another address than the articles know it by: the live shop
 * sells "kashmiri-almonds", the starter data "kashmiri-mamra-almonds". Only the same food belongs
 * in one line. Mazafati and Medjool are different dates, so they are not listed.
 */
const SAME = [
  ["kashmiri-mamra-almonds", "kashmiri-almonds"],
  ["premium-cashew-nuts", "premium-whole-cashews-w320"],
];

/** The product with this address, or the same food under its other address. */
export function findSameProduct<T extends { slug: string }>(products: T[], slug: string): T | undefined {
  const names = [slug, ...(SAME.find((line) => line.includes(slug)) ?? [])];
  return names.flatMap((name) => products.find((product) => product.slug === name) ?? [])[0];
}

/** Every food the pictures and serving tips know, as it stands in a product's address and as people say it. */
const KINDS: [part: string, name: string][] = [
  ["almond", "almonds"], ["walnut", "walnuts"], ["cashew", "cashews"], ["apricot", "apricots"],
  ["date", "dates"], ["cherr", "cherries"], ["raisin", "raisins"], ["figs", "figs"], ["pistachio", "pistachios"],
  ["makhana", "makhana"], ["pumpkin-seed", "pumpkin seeds"], ["honey", "honey"], ["shilajit", "shilajit"],
];
const kindOf = (slug: string) => KINDS.find(([part]) => slug.includes(part));

/** True for almonds and almonds, and also for Mazafati and Medjool: both are dates. */
export const isSameKind = (one: string, other: string) => one === other || (kindOf(one) !== undefined && kindOf(one) === kindOf(other));

/** For pictures and serving tips, where any dates will do, but not a gift box with dates. Where an amount or an origin is told, use findSameProduct. */
export function findKind<T extends { slug: string; category?: string }>(products: T[], slug: string): T | undefined {
  return findSameProduct(products, slug) ?? products.find((product) => product.category !== "gift-boxes" && isSameKind(product.slug, slug));
}

const kindsIn = (products: { slug: string }[]) => [...new Set(products.flatMap(({ slug }) => kindOf(slug)?.[1] ?? []))];

/** "Almonds, walnuts, cashews": what these products are, each once. */
export function namesOfKinds(products: { slug: string }[]) {
  const names = kindsIn(products).join(", ");
  return names && names[0].toUpperCase() + names.slice(1);
}

const list = new Intl.ListFormat("en-GB", { type: "conjunction" });

/**
 * The foods on sale, for titles and for the texts that search engines show, so that they never name
 * something the shop does not have. `kashmiri` holds the foods of which every product on sale says that it grows in Kashmir.
 */
export function foodsOnSale(products: { slug: string; origin?: string | null }[]) {
  const all = KINDS.map(([, name]) => name).filter((name) => name !== "shilajit" && kindsIn(products).includes(name));
  const fromElsewhere = kindsIn(products.filter(({ origin }) => !/kashmir/i.test(origin ?? "")));
  const kashmiri = all.filter((name) => !fromElsewhere.includes(name));
  const others = all.filter((name) => !kashmiri.includes(name));
  return { all: list.format(all), kashmiri: list.format(kashmiri), others: list.format(others) };
}
