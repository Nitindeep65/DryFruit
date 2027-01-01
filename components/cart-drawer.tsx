"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { Check, X } from "lucide-react";
import { CouponField } from "@/app/(website)/checkout/coupon-field";
import { PriceLines } from "@/app/(website)/checkout/order-sidebar";
import { useDress, useFestival } from "@/components/festival/use-festival";
import { ProductImage } from "@/components/site/product-image";
import { ProductLine } from "@/components/site/product-line";
import { QuantityStepper } from "@/components/site/quantity-stepper";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { Product } from "@/lib/data";
import { packSize, rupees } from "@/lib/format";
import { orderTotals, unitPrice } from "@/lib/pricing";
import { missingForFree } from "@/lib/shop-rules";
import { checkoutPath, useCart, useShopProducts, type CartItem } from "@/lib/store";
import { useDeliveryTexts, useShopRules } from "@/lib/use-shop-rules";
import { cn } from "@/lib/utils";

/**
 * The cart. The list scrolls and the foot stays. On a low screen, such as a phone on its
 * side, everything scrolls together and only the button stays.
 */
export function CartDrawer() {
  const { items, isOpen, setIsOpen, getTotalPrice, coupon: entered, setCoupon } = useCart();
  const rules = useShopRules();
  const { cod } = useDeliveryTexts();
  const festival = useFestival();
  const dress = useDress();
  const title = useRef<HTMLHeadingElement>(null);
  const subtotal = getTotalPrice();
  const { coupon, shippingFee, discount, total } = orderTotals({ subtotal, coupon: entered }, rules);
  const missing = missingForFree(rules, subtotal);
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
  const close = () => setIsOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        {...dress}
        side="right"
        showCloseButton={false}
        className="gap-0 bg-background data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <div className="festive flex h-16 shrink-0 items-center gap-3 border-b border-border pl-4 pr-2 festival:bg-sand sm:pl-5">
          <span aria-hidden="true" className="festival-mark -mr-1 size-9 shrink-0" />
          <SheetTitle ref={title} tabIndex={-1} className="text-2xl text-walnut outline-none">Your cart</SheetTitle>
          {pieces > 0 && <span className="text-sm text-muted-foreground" role="status">{pieces} {pieces === 1 ? "item" : "items"}</span>}
          <SheetClose render={<Button variant="ghost" size="icon-touch" className="ml-auto festival:text-walnut festival:hover:bg-walnut/10 festival:hover:text-walnut" />} aria-label="Close the cart"><X /></SheetClose>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-5">
            <div className="relative -mx-4 aspect-[2/1] shrink-0 overflow-hidden bg-[#5E3A27] festival:bg-(--festival-ground) sm:-mx-5" aria-hidden="true">
              <Image src={festival?.picture ? `${festival.picture}-phone-800.webp` : "/moments/guests.jpg"} alt="" fill sizes="448px" className="object-cover object-[50%_45%] festival:object-[50%_58%]" />
            </div>
            <p className="mt-6 font-heading text-[1.75rem] leading-tight text-walnut">Your cart is empty</p>
            <p className="mt-2 text-base text-muted-foreground">Nuts, dried fruits and honey are waiting in the shop.</p>
            <Link href="/shop" onClick={close} className={cn(buttonVariants({ variant: "cta", size: "xl" }), "mt-6 w-full")}>Go to the shop</Link>
            <Suggestions title="Or begin with these" items={items} missing={0} count={3} onLeave={close} onAdded={() => title.current?.focus()} />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col [@media(max-height:620px)]:overflow-y-auto [@media(max-height:620px)]:overscroll-contain">
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 [@media(max-height:620px)]:flex-none [@media(max-height:620px)]:overflow-visible">
              <ul aria-label="Products in your cart" className="divide-y divide-border">
                {items.map((item) => (
                  <CartLine
                    key={`${item.product.id}-${item.variant.id}-${item.subscriptionInterval ?? "once"}`}
                    item={item}
                    onLeave={close}
                    // Its button is gone, so the focus moves to the title.
                    onRemoved={() => title.current?.focus()}
                  />
                ))}
              </ul>
              <Suggestions
                title={missing > 0 ? "Add one of these for free delivery" : "Goes well with it"}
                items={items} missing={missing} count={2} onLeave={close} onAdded={() => title.current?.focus()}
              />
            </div>

            <div className="mt-auto shrink-0 border-t border-border bg-card px-4 pt-3 sm:px-5">
              <FreeDelivery subtotal={subtotal} missing={missing} />
              <CouponField coupon={coupon} subtotal={subtotal} onApply={setCoupon} onRemove={() => setCoupon(null)} />
              <PriceLines subtotal={subtotal} shippingFee={shippingFee} discount={discount} couponCode={coupon?.code} total={total} className="border-t border-border pt-3" />
              {cod && <p className="mt-1 text-sm text-muted-foreground">{cod}</p>}
            </div>
            <div className="sticky bottom-0 shrink-0 bg-card px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-5">
              <Link
                href={checkoutPath(coupon)}
                onClick={close}
                className={cn(buttonVariants({ variant: "cta", size: "xl" }), "w-full tabular-nums")}
              >
                Checkout · {rupees(total)}
              </Link>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function CartLine({ item, onLeave, onRemoved }: { item: CartItem; onLeave: () => void; onRemoved: () => void }) {
  const { updateQuantity, removeItem } = useCart();
  const { product, variant, quantity, subscriptionInterval } = item;
  const price = unitPrice(variant.price, subscriptionInterval);

  return (
    <li className="flex gap-3 py-4 sm:gap-4">
      <Link href={`/product/${product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true" className="relative block size-18 shrink-0 overflow-hidden rounded-xl bg-sand sm:size-20">
        <ProductImage src={product.images?.[0]} alt="" category={product.category} sizes="80px" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 text-sm leading-snug">
            <Link href={`/product/${product.slug}`} onClick={onLeave} className="text-base font-semibold leading-snug text-walnut underline-offset-4 [overflow-wrap:anywhere] hover:underline">{product.name}</Link>
            <p className="mt-0.5 tabular-nums text-muted-foreground">{packSize(variant)} · {rupees(price)} each</p>
            {subscriptionInterval === "monthly" && <p className="text-muted-foreground">Every month</p>}
          </div>
          <p className="shrink-0 text-base font-bold tabular-nums text-walnut">{rupees(price * quantity)}</p>
        </div>
        <div className="mt-2.5 flex items-center gap-1">
          <QuantityStepper value={quantity} label={product.name} onChange={(next) => updateQuantity(product.id, variant.id, next, subscriptionInterval)} />
          <button
            type="button"
            onClick={() => { removeItem(product.id, variant.id, subscriptionInterval); onRemoved(); }}
            className="h-11 rounded-lg px-2 text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-destructive"
          >
            Remove<span className="sr-only"> {product.name}, {packSize(variant)}</span>
          </button>
        </div>
      </div>
    </li>
  );
}

/** Products that are not in the cart yet: those paired with what is in it, and first those that reach free delivery. */
function Suggestions({ title, items, missing, count, onLeave, onAdded }: {
  title: string; items: CartItem[]; missing: number; count: number; onLeave: () => void;
  /** The line moves up into the cart, so its button is gone. */
  onAdded: () => void;
}) {
  const products = useShopProducts();
  const inCart = items.map(({ product }) => product.slug);
  const pairs = items.flatMap(({ product }) => products.find(({ slug }) => slug === product.slug)?.pairsWith ?? []);
  const rank = (product: Product) => {
    const price = product.variants.find(({ inStock }) => inStock)?.price ?? 0;
    return (missing > 0 && price < missing ? 4 : 0) + (pairs.includes(product.slug) ? 0 : 2) + (product.isBestseller ? 0 : 1);
  };
  const shown = products
    .filter(({ slug, variants }) => !inCart.includes(slug) && variants.some(({ inStock }) => inStock))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, count);
  // "For free delivery" must be true for each of them.
  if (shown.length === 0 || (missing > 0 && shown.some((product) => rank(product) >= 4))) return null;

  return (
    <section aria-label={title} className="mb-4 mt-2 rounded-xl bg-sand px-3 pb-1 pt-3">
      <p className="text-sm font-semibold text-walnut">{title}</p>
      <ul className="divide-y divide-walnut/10">
        {shown.map((product) => <li key={product.id} className="py-2.5"><ProductLine product={product} onLeave={onLeave} onAdded={onAdded} /></li>)}
      </ul>
    </section>
  );
}

/** How much is missing for free delivery. */
function FreeDelivery({ subtotal, missing }: { subtotal: number; missing: number }) {
  if (missing <= 0) {
    return <p className="flex items-center gap-1.5 text-sm font-semibold text-sage"><Check className="size-4" aria-hidden="true" /> Free delivery on this order</p>;
  }
  return (
    <div>
      <p className="text-sm text-walnut">Add <span className="font-semibold tabular-nums">{rupees(missing)}</span> more for free delivery</p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-sand" aria-hidden="true">
        <div className="h-full rounded-full bg-sage transition-[width] duration-200" style={{ width: `${(subtotal / (subtotal + missing)) * 100}%` }} />
      </div>
    </div>
  );
}
