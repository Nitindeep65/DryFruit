import type { MetadataRoute } from "next";
import { posts } from "@/lib/blog";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";

/** Dates are only given where they are real. Search engines ignore a sitemap that says "changed today" every day. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await productsForKeptPage({ limit: 200 });
  return [
    ...["", "/shop", "/gifting", "/why-us", "/nutrition", "/support", "/terms"].map((path) => ({ url: `${SHOP.url}${path}` })),
    { url: `${SHOP.url}/blog`, ...(posts[0] && { lastModified: posts[0].updated }) },
    ...products.map(({ slug, updatedAt }) => ({ url: `${SHOP.url}/product/${slug}`, lastModified: updatedAt })),
    ...posts.map(({ slug, updated }) => ({ url: `${SHOP.url}/blog/${slug}`, lastModified: updated })),
  ];
}
