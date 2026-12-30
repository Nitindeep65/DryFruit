import type { Category, Product } from "@/lib/data";
import { SHOP_GROUPS } from "@/lib/shop-facts";
import { searchProducts } from "@/lib/product-search";

export type FilterOption = { id: string; label: string; fits: (product: Product) => boolean };

/** The pack a card shows first, so filtering and sorting go by the price that is on screen. */
const shownPrice = (product: Product) => (product.variants.find((pack) => pack.inStock) ?? product.variants[0]).price;
const soldOut = (product: Product) => product.variants.every((pack) => !pack.inStock);

// "Bam, Iran (traded via Kashmir)" is not grown in Kashmir.
const fromKashmir = (product: Product) => /kashmir/i.test(product.origin.replace(/\(.*?\)/g, ""));

const group = (category: Category, label: string): FilterOption => ({
  id: category,
  label,
  fits: (product) => product.category === category,
});
const price = (id: string, label: string, min: number, max: number): FilterOption => ({
  id,
  label,
  fits: (product) => shownPrice(product) >= min && shownPrice(product) < max,
});

export const GROUPS = [
  ...SHOP_GROUPS.map(({ category, label }) => group(category, label)),
  group("seeds", "Seeds"),
  group("nut-butters", "Nut butters"),
  group("gift-boxes", "Gift boxes"),
];

export const PRICES = [
  price("under-200", "Under ₹200", 0, 200),
  price("200-500", "₹200 – ₹500", 200, 500),
  price("500-1000", "₹500 – ₹1,000", 500, 1000),
  price("over-1000", "Over ₹1,000", 1000, Infinity),
];

export const ORIGINS: FilterOption[] = [
  { id: "kashmir", label: "From Kashmir", fits: fromKashmir },
  { id: "other", label: "From elsewhere", fits: (product) => !fromKashmir(product) },
];

export const SORTS: { id: string; label: string; order: (a: Product, b: Product) => number }[] = [
  { id: "featured", label: "Featured", order: () => 0 },
  { id: "price-asc", label: "Price: low to high", order: (a, b) => shownPrice(a) - shownPrice(b) },
  { id: "price-desc", label: "Price: high to low", order: (a, b) => shownPrice(b) - shownPrice(a) },
  { id: "newest", label: "Newest", order: (a, b) => Number(!!b.isNew) - Number(!!a.isNew) },
];

export type ShopFilters = { category: string[]; price: string[]; origin: string[]; search: string; sort: string };
export const NO_FILTERS: ShopFilters = { category: [], price: [], origin: [], search: "", sort: SORTS[0].id };

export function findProducts(products: Product[], filters: ShopFilters) {
  const allows = (options: FilterOption[], chosen: string[], product: Product) =>
    chosen.length === 0 || options.some((option) => chosen.includes(option.id) && option.fits(product));
  const { order } = SORTS.find(({ id }) => id === filters.sort) ?? SORTS[0];

  return searchProducts(products, filters.search)
    .filter(
      (product) =>
        allows(GROUPS, filters.category, product) &&
        allows(PRICES, filters.price, product) &&
        allows(ORIGINS, filters.origin, product)
    )
    .sort((a, b) => Number(soldOut(a)) - Number(soldOut(b)) || order(a, b));
}

/** Leaves out choices that no product has. Those already chosen stay, so they can be taken off. */
export const usefulOptions = (options: FilterOption[], products: Product[], chosen: string[]) =>
  options.filter((option) => chosen.includes(option.id) || products.some(option.fits));
