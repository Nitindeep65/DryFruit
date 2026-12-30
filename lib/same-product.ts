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
  ["date", "dates"], ["cherr", "cherries"], ["honey", "honey"], ["shilajit", "shilajit"],
];
const kindOf = (slug: string) => KINDS.find(([part]) => slug.includes(part));

/** True for almonds and almonds, and also for Mazafati and Medjool: both are dates. */
export const isSameKind = (one: string, other: string) => one === other || (kindOf(one) !== undefined && kindOf(one) === kindOf(other));

/** For pictures and serving tips, where any dates will do, but not a gift box with dates. Where an amount or an origin is told, use findSameProduct. */
export function findKind<T extends { slug: string; category?: string }>(products: T[], slug: string): T | undefined {
  return findSameProduct(products, slug) ?? products.find((product) => product.category !== "gift-boxes" && isSameKind(product.slug, slug));
}

/** "Almonds, walnuts, cashews": what these products are, each once. */
export function namesOfKinds(products: { slug: string }[]) {
  const names = [...new Set(products.flatMap(({ slug }) => kindOf(slug)?.[1] ?? []))].join(", ");
  return names && names[0].toUpperCase() + names.slice(1);
}
