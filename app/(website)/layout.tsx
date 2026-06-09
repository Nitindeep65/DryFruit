import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Analytics } from "@vercel/analytics/next";
import dynamic from "next/dynamic";

const CartDrawer = dynamic(() => import("@/components/cart-drawer").then((mod) => mod.CartDrawer), {
  ssr: false,
});

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <Analytics />
    </div>
  );
}
