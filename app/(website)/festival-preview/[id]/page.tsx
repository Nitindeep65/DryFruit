import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/home/home-page";
import { festivals } from "@/lib/festivals";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage } from "@/lib/refresh-pages";

export const metadata: Metadata = { title: "Festival preview", robots: { index: false, follow: false } };
export const dynamicParams = false;
export const generateStaticParams = () => festivals.map(({ id }) => ({ id }));

/** The home page as it looks during one festival. The admin area links here. */
export default async function FestivalPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const festival = festivals.find((each) => each.id === id);
  if (!festival) notFound();
  const products = await productsForKeptPage({ limit: 100 });
  return <HomePage products={products.map(convertDBProduct)} festival={festival} />;
}
