import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/home/home-page";
import { SiteFrame } from "@/components/site/site-frame";
import { isAdmin } from "@/lib/admin-auth";
import { festivalsWith, NO_SWITCHES } from "@/lib/festivals";
import { getFestivalSwitches } from "@/lib/persistence/festivals";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, frontForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";

export const metadata: Metadata = { title: "Festival preview", robots: { index: false, follow: false } };

/**
 * The home page as it looks during one festival, with the header and the footer in its dress. It stands outside
 * the shop's layout, because that one wears the festival of today. The admin area links here. Only for the owner,
 * because the words can name a discount that has not begun. On a developer's computer it opens without signing in.
 */
export default async function FestivalPreview({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV === "production" && !(await isAdmin())) notFound();
  const { id } = await params;
  const switches = await getFestivalSwitches().catch((error) => {
    console.error("Error reading the changed festivals for a preview:", error);
    return NO_SWITCHES;
  });
  const festival = festivalsWith(switches).find((each) => each.id === id);
  if (!festival) notFound();
  const products = await productsForKeptPage({ limit: 100 });
  return (
    <SiteFrame festival={festival}>
      <HomePage products={products.map(convertDBProduct)} festival={festival} rules={await rulesForKeptPage()} front={await frontForKeptPage()} />
    </SiteFrame>
  );
}
