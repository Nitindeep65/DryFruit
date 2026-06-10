import type { Metadata } from "next";
import { listProducts } from "@/lib/persistence/products";
import { GiftingClient } from "./gifting-client";

export const metadata: Metadata = {
  title: "Kashmiri Dry Fruit Gift Boxes – Festive, Corporate & Custom Gifting",
  description:
    "Premium Kashmiri dry fruit gift boxes — Mamra almonds, walnuts, saffron & apricots from J&K farms. Perfect for Diwali, Eid, weddings & corporate gifting. Custom branding, bulk pricing & pan-India delivery. Starting ₹799.",
  alternates: { canonical: "https://www.valleynuts.shop/gifting" },
  openGraph: {
    title: "Kashmiri Dry Fruit Gift Boxes – Festive & Corporate Gifting | ValleyNuts",
    description:
      "Curated Kashmiri dry fruit gift boxes — Mamra almonds, walnuts & saffron from J&K. Custom branding for corporates. Bulk pricing available.",
    url: "https://www.valleynuts.shop/gifting",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

export default async function GiftingPage() {
  let giftBoxes: any[] = [];
  try {
    const { products } = await listProducts({ category: "gift-boxes" as any });
    giftBoxes = products;
  } catch (error) {
    console.error("Error fetching gift-boxes from db:", error);
  }

  return <GiftingClient giftBoxes={giftBoxes} />;
}
