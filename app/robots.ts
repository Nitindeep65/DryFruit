import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/checkout/", "/api/"],
      },
    ],
    sitemap: "https://www.valleynuts.shop/sitemap.xml",
    host: "https://www.valleynuts.shop",
  };
}
