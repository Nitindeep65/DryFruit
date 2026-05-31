import type { Metadata } from "next";
import { Suspense } from "react";
import ShopClient from "./shop-client";

export const metadata: Metadata = {
  title: "Shop Kashmiri Dry Fruits – Mamra Almonds, Walnuts, Saffron & More",
  description:
    "Browse authentic Kashmiri dry fruits — Mamra almonds, Kashmiri walnuts, Lolab Valley apricots, Pulwama saffron & more. Lab-tested, FSSAI certified, direct from J&K farms. Free shipping ₹499+.",
  keywords: [
    "buy kashmiri dry fruits online",
    "kashmiri mamra almonds buy",
    "kashmiri walnuts online india",
    "kashmiri saffron buy online",
    "lolab valley apricots",
    "dry fruits from jammu kashmir",
    "authentic kashmiri nuts",
    "GI tagged kashmiri products",
    "lab tested dry fruits india",
    "FSSAI certified dry fruits",
    "kashmir valley dry fruits shop",
    "kashmiri dry fruit gift box",
  ],
  alternates: {
    canonical: "https://www.valleynuts.shop/shop",
  },
  openGraph: {
    title: "Shop Kashmiri Dry Fruits – Mamra Almonds, Walnuts, Saffron | ValleyNuts",
    description:
      "Authentic Kashmiri dry fruits — Mamra almonds, walnuts, saffron & apricots. Lab-tested, direct from J&K farms. Free shipping ₹499+.",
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
