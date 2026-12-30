"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { CartBar } from "@/components/cart-bar";
import { VisitCounter } from "@/components/visit-counter";
import { useCart, useProductStore } from "@/lib/store";
import { useQuiet } from "@/lib/use-quiet";

const Toaster = dynamic(() => import("sonner").then((mod) => mod.Toaster), { ssr: false });

const CartDrawer = dynamic(() => import("@/components/cart-drawer").then((mod) => mod.CartDrawer), {
  ssr: false,
});

export function WebsiteOverlays() {
  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const cartOpen = useCart((state) => state.isOpen);
  const quiet = useQuiet();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <>
      <VisitCounter />
      <CartBar />
      {(quiet || cartOpen) && <CartDrawer />}
      {/* Without waiting: a message that is sent before it is there would be lost. */}
      <Toaster
        position="bottom-center"
        mobileOffset={{ bottom: "calc(var(--phone-bar, 0px) + var(--buy-bar, 0px) + env(safe-area-inset-bottom) + 12px)" }}
        toastOptions={{ duration: 3000, style: { background: "var(--deodar)", color: "var(--cream)", border: 0, fontFamily: "inherit", fontSize: "0.9375rem" } }}
      />
    </>
  );
}
