import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/home/home-page";
import { festivals, festivalsWith, NO_SWITCHES } from "@/lib/festivals";
import { getFestivalSwitches } from "@/lib/persistence/festivals";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";

export const metadata: Metadata = { title: "Festival preview", robots: { index: false, follow: false } };
export const dynamicParams = false;
export const generateStaticParams = () => festivals.map(({ id }) => ({ id }));

/** The home page as it looks during one festival. The admin area links here. */
export default async function FestivalPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const switches = await getFestivalSwitches().catch((error) => {
    console.error("Error reading the changed festivals for a preview:", error);
    return NO_SWITCHES;
  });
  const festival = festivalsWith(switches).find((each) => each.id === id);
  if (!festival) notFound();
  const products = await productsForKeptPage({ limit: 100 });
  return <HomePage products={products.map(convertDBProduct)} festival={festival} rules={await rulesForKeptPage()} />;
}
