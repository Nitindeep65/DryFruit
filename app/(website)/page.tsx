import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";
import { currentFestival } from "@/lib/persistence/festivals";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { foodsOnSale } from "@/lib/same-product";
import { SHOP } from "@/lib/shop-facts";
import { deliveryTexts } from "@/lib/shop-rules";

export async function generateMetadata(): Promise<Metadata> {
  const { free } = deliveryTexts(await rulesForKeptPage());
  const { all, kashmiri, others } = foodsOnSale(await productsForKeptPage({ limit: 100 }));
  if (!kashmiri) return { alternates: { canonical: SHOP.url } };
  return {
    title: { absolute: `${SHOP.name} – Kashmiri ${kashmiri}${others && `, ${others}`}` },
    description: `Buy ${all} online in India. The ${kashmiri} come from Kashmir. Pack sizes and the price of 100 g are on every product's page. ${free}.`,
    alternates: { canonical: SHOP.url },
  };
}

export default async function Home() {
  const [products, festival, rules] = await Promise.all([productsForKeptPage({ limit: 100 }), currentFestival(), rulesForKeptPage()]);
  return <HomePage products={products.map(convertDBProduct)} festival={festival} rules={rules} />;
}
