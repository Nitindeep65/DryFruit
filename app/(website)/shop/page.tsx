import type { Metadata } from "next";
import { Suspense } from "react";
import ShopClient from "./shop-client";

export const metadata: Metadata = {
  title: "Shop Premium Dry Fruits – Almonds, Walnuts, Cashews, Dates",
  description:
    "Browse our full range of lab-tested dry fruits. Filter by category, health goal, or price. Nuts, dried fruits, seeds, trail mixes, nut butters & gift boxes. Free shipping on ₹499+.",
  keywords: [
    "buy almonds online india",
    "buy walnuts online",
    "cashews online",
    "dry fruits shop india",
    "healthy snacks online",
    "trail mix india",
    "nut butter india",
    "dry fruit gift box india",
  ],
  alternates: {
    canonical: "https://www.valleynuts.shop/shop",
  },
  openGraph: {
    title: "Shop Premium Dry Fruits | ValleyNuts",
    description:
      "Browse lab-tested almonds, walnuts, cashews, dates & more. Free shipping on ₹499+.",
    url: "https://www.valleynuts.shop/shop",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          Loading products…
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
