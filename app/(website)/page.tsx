import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";
import { currentFestival } from "@/lib/persistence/festivals";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";

export const metadata: Metadata = { alternates: { canonical: SHOP.url } };

export default async function Home() {
  const [products, festival] = await Promise.all([productsForKeptPage({ limit: 100 }), currentFestival()]);
  return <HomePage products={products.map(convertDBProduct)} festival={festival} />;
}
