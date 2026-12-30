"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { ChevronUp } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { rupees } from "@/lib/format";
import { missingForFree } from "@/lib/shop-rules";
import { checkoutPath, useCart } from "@/lib/store";
import { useBarHeight } from "@/lib/use-bar-height";
import { useMounted } from "@/lib/use-mounted";
import { useShopRules } from "@/lib/use-shop-rules";
import { cn } from "@/lib/utils";

/** Where people look around and add things. The home page stays as it is, and a product page has its own bar. */
const BROWSING = /^\/(shop|blog|gifting|nutrition|why-us)(\/|$)/;

/**
 * What is in the cart and one press to the checkout, while someone looks around. The left
 * half opens the cart. It sits above the phone bar; on a wide screen it is a small panel.
 */
export function CartBar() {
  const pathname = usePathname();
  const { items, coupon, getTotalPrice, setIsOpen } = useCart();
  const rules = useShopRules();
  // The saved cart is only known in the browser, so the first drawing must not show it.
  const mounted = useMounted();
  const row = useRef<HTMLDivElement>(null);
  const shown = mounted && items.length > 0 && BROWSING.test(pathname);
  useBarHeight(row, shown);

  if (!shown) return null;
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = getTotalPrice();
  const missing = missingForFree(rules, total);
  return (
    <section
      data-bar
      aria-label="Your order so far"
      className="fixed inset-x-0 bottom-[calc(var(--phone-bar,0px)+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background duration-200 animate-in slide-in-from-bottom-4 fade-in lg:inset-x-auto lg:bottom-6 lg:left-1/2 lg:w-[27rem] lg:-translate-x-1/2 lg:rounded-xl lg:border lg:shadow-lg print:hidden [@media(max-height:30rem)]:hidden"
    >
      <div ref={row} className="mx-auto flex max-w-2xl items-center gap-2 py-2 pl-2 pr-4 lg:pr-2">
        <button
          type="button"
          data-count="cart"
          onClick={() => setIsOpen(true)}
          className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left hover:bg-walnut/5 focus-visible:outline-2"
        >
          <span className="min-w-0">
            <span className="block text-base font-bold leading-tight tabular-nums text-walnut">{pieces} {pieces === 1 ? "item" : "items"} · {rupees(total)}</span>
            <span className={cn("block truncate text-sm leading-tight", missing > 0 ? "text-muted-foreground" : "text-sage")}>
              {missing > 0 ? `${rupees(missing)} more for free delivery` : "Free delivery"}
            </span>
          </span>
          <ChevronUp className="size-5 shrink-0 text-earth" aria-hidden="true" />
          <span className="sr-only">See the cart</span>
        </button>
        <Link href={checkoutPath(coupon)} className={buttonVariants({ variant: "cta", size: "xl", className: "px-6" })}>Checkout</Link>
      </div>
    </section>
  );
}
