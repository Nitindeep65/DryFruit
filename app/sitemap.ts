import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { productPictures } from "@/lib/product-pictures";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { SHOP, SHOP_GROUPS } from "@/lib/shop-facts";
import { absolute } from "@/lib/structured-data";

/** Once an hour it looks for an article whose day has come. */
export const revalidate = 3600;

/** Dates are only given where they are real. Search engines ignore a sitemap that says "changed today" every day. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await productsForKeptPage({ limit: 200 });
  const posts = getPosts();
  const newest = posts.map(({ updated }) => updated).sort().at(-1);
  // Next.js writes picture addresses as they are, and "&" would break the file.
  const pictures = (addresses: string[]) => addresses.map((address) => absolute(address).replace(/&/g, "&amp;"));
  return [
    ...["", "/shop", "/gifting", "/why-us", "/nutrition", "/dry-fruit-calculator", "/support", "/track", "/terms", "/sitemap"].map((path) => ({ url: `${SHOP.url}${path}` })),
    ...SHOP_GROUPS.filter(({ category }) => products.some((product) => product.category === category)).map(({ page }) => ({ url: `${SHOP.url}${page}` })),
    { url: `${SHOP.url}/blog`, ...(newest && { lastModified: newest }) },
    ...products.map(({ slug, updatedAt, images }) => ({ url: `${SHOP.url}/product/${encodeURIComponent(slug)}`, lastModified: updatedAt, images: pictures(productPictures(slug, images)) })),
    ...posts.map(({ slug, updated, picture }) => ({ url: `${SHOP.url}/blog/${slug}`, lastModified: updated, images: pictures([picture.src]) })),
  ];
}
