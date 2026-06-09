"use client";

import dynamic from "next/dynamic";

const CartDrawer = dynamic(() => import("@/components/cart-drawer").then((mod) => mod.CartDrawer), {
  ssr: false,
});

export function WebsiteOverlays() {
  return <CartDrawer />;
}
