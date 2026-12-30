import { listProducts } from "@/lib/persistence/products";
import { SHOP_GROUPS } from "@/lib/shop-facts";

export type ShopGroup = Pick<(typeof SHOP_GROUPS)[number], "category" | "page" | "label" | "picture">;

/** The groups that hold something to buy, so that no menu leads to an empty shelf. */
export const groupsWith = (products: { category: string; variants: unknown[] }[]): ShopGroup[] =>
  SHOP_GROUPS.filter(({ category }) => products.some((product) => product.category === category && product.variants.length > 0));

/** For the menu and the footer of every page. When the shop cannot be read they show all groups, because a page must not fail over its menu. */
export async function groupsOnSale(): Promise<ShopGroup[]> {
  try {
    const groups = groupsWith((await listProducts({ limit: 200 })).products);
    return groups.length > 0 ? groups : [...SHOP_GROUPS];
  } catch (error) {
    console.error("Error reading the groups for the menu:", error);
    return [...SHOP_GROUPS];
  }
}
