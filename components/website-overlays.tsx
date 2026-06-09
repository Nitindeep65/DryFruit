"use client";

import { useEffect } from "react";
import { useProductStore } from "@/lib/store";
import dynamic from "next/dynamic";

const CartDrawer = dynamic(() => import("@/components/cart-drawer").then((mod) => mod.CartDrawer), {
  ssr: false,
});

export function WebsiteOverlays() {
  const fetchProducts = useProductStore((state) => state.fetchProducts);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return <CartDrawer />;
}
