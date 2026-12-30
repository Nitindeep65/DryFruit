import type { Metadata } from "next";
import { Suspense } from "react";
import { Moments } from "@/components/home/moments";
import { Promises } from "@/components/home/promises";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { DELIVERY, SHOP } from "@/lib/shop-facts";
import { NO_FILTERS } from "./filters";
import ShopClient, { ShopList } from "./shop-client";

const title = "Buy dry fruits, nuts and honey online";
const description = `Walnuts, almonds, cashews, dried apricots, dates, cherries and mountain honey. Each product shows its origin, pack sizes and price per 100 g. ${DELIVERY.free}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SHOP.url}/shop` },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SHOP.name,
    title,
    description,
    url: `${SHOP.url}/shop`,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

export default async function ShopPage() {
  const products = (await productsForKeptPage({ limit: 100 })).map(convertDBProduct);
  // The page is built without knowing the address, so it first holds the whole list. The filters follow in the browser.
  return (
    <>
      <Suspense fallback={<ShopList products={products} filters={NO_FILTERS} />}>
        <ShopClient products={products} />
      </Suspense>
      <Moments products={products} />
      <Promises />
    </>
  );
}
