import type { Metadata } from "next";
import { Suspense } from "react";
import { Moments } from "@/components/home/moments";
import { Promises } from "@/components/home/promises";
import { Container, TextLink } from "@/components/site/section";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { DELIVERY, SHOP, SHOP_GROUPS } from "@/lib/shop-facts";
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
      <Guides groups={SHOP_GROUPS.filter(({ category }) => products.some((product) => product.category === category))} />
      <Promises />
    </>
  );
}

/** The pages of the groups, for reading up. The filters above only sort this page. */
function Guides({ groups }: { groups: { page: string; label: string }[] }) {
  if (groups.length === 0) return null;
  return (
    <Container className="pb-12 sm:pb-16">
      <h2 className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Compare before you choose</h2>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">Origin, packs and the price of 100 g side by side, and what to look for.</p>
      <ul className="mt-4 flex flex-wrap gap-x-8">
        {groups.map(({ page, label }) => <li key={page}><TextLink href={page} className="text-base">{label} compared</TextLink></li>)}
      </ul>
    </Container>
  );
}
