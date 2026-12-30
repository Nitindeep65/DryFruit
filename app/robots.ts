import type { MetadataRoute } from "next";
import { SHOP } from "@/lib/shop-facts";

/**
 * Open to every search engine and AI assistant (Google, Bing, ChatGPT, Perplexity, Claude and others).
 * The checkout and account pages are not closed here: they say "noindex" themselves, and a crawler
 * has to be able to read that. Pictures from the admin area are under /api, and Google has to see them.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/api/pictures/"], disallow: ["/admin", "/api/"] }],
    sitemap: `${SHOP.url}/sitemap.xml`,
  };
}
