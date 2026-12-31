import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";
import { currentFestival } from "@/lib/persistence/festivals";
import { convertDBProduct } from "@/lib/product-conversion";
import { frontForKeptPage, googleCodeForKeptPage, productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { foodsOnSale } from "@/lib/same-product";
import { SHOP } from "@/lib/shop-facts";
import { deliveryTexts } from "@/lib/shop-rules";

export async function generateMetadata(): Promise<Metadata> {
  const { free } = deliveryTexts(await rulesForKeptPage());
  const { all, kashmiri, others } = foodsOnSale(await productsForKeptPage({ limit: 100 }));
  const bing = process.env.BING_SITE_VERIFICATION;
  const page: Metadata = {
    alternates: { canonical: SHOP.url },
    // Shows Google and Bing that the shop is the owner's. Both look for it on this page only.
    verification: { google: (await googleCodeForKeptPage()) ?? undefined, ...(bing && { other: { "msvalidate.01": bing } }) },
  };
  if (!kashmiri) return page;
  return {
    ...page,
    title: { absolute: `${SHOP.name} – Kashmiri ${kashmiri}${others && `, ${others}`}` },
    description: `Buy ${all} online in India. The ${kashmiri} come from Kashmir. Pack sizes and the price of 100 g are on every product's page. ${free}.`,
  };
}

export default async function Home() {
  const [products, festival, rules, front] = await Promise.all([productsForKeptPage({ limit: 100 }), currentFestival(), rulesForKeptPage(), frontForKeptPage()]);
  return <HomePage products={products.map(convertDBProduct)} festival={festival} rules={rules} front={front} />;
}
