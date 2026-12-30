"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { CartBar } from "@/components/cart-bar";
import { VisitCounter } from "@/components/visit-counter";
import { useProductStore } from "@/lib/store";

const CartDrawer = dynamic(() => import("@/components/cart-drawer").then((mod) => mod.CartDrawer), {
  ssr: false,
});

export function WebsiteOverlays() {
  const fetchProducts = useProductStore((state) => state.fetchProducts);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <>
      <VisitCounter />
      <CartDrawer />
      <CartBar />
      <Toaster
        position="bottom-center"
        mobileOffset={{ bottom: "calc(var(--phone-bar, 0px) + var(--buy-bar, 0px) + env(safe-area-inset-bottom) + 12px)" }}
        toastOptions={{ duration: 3000, style: { background: "var(--deodar)", color: "var(--cream)", border: 0, fontFamily: "inherit", fontSize: "0.9375rem" } }}
      />
    </>
  );
}
