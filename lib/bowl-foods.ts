import type { Product, ProductVariant } from "@/lib/data";
import { gramsOf } from "@/lib/format";

/** A food for the calculator "How much do you need?", with its packs in stock. */
export type BowlFood = { product: Product; packs: { pack: ProductVariant; grams: number; price: number }[] };

export const smallestPack = ({ packs }: BowlFood) => Math.min(...packs.map(({ grams }) => grams));

/** What can go into a bowl: weighed food that is in stock, small packs first. No honey, no resin, no gift boxes. Empty when all is sold out: then the calculator is not shown. */
export const foodsForBowls = (products: Product[]): BowlFood[] =>
  products
    .filter(({ slug, category }) => (category === "nuts" || category === "dried-fruits") && !slug.includes("shilajit"))
    .map((product) => ({ product, packs: product.variants.filter((pack) => pack.inStock && gramsOf(pack) > 0).map((pack) => ({ pack, grams: gramsOf(pack), price: pack.price })) }))
    .filter(({ packs }) => packs.length > 0)
    .slice(0, 6)
    .sort((a, b) => smallestPack(a) - smallestPack(b));
