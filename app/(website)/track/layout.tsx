import type { Metadata } from "next";
import { SHOP } from "@/lib/shop-facts";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Enter your order number to see if your parcel is being packed, on its way or delivered, with the courier's tracking number once it has left.",
  // Links in messages carry an order number. Search engines keep only the page without one.
  alternates: { canonical: `${SHOP.url}/track` },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
