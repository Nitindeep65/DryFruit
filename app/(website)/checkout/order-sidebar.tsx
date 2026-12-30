"use client";

import { useId, useState } from "react";
import { ChevronDown, Mail, RotateCcw, Truck } from "lucide-react";
import { ProductImage } from "@/components/site/product-image";
import { Checkbox } from "@/components/ui/checkbox";
import { packSize, rupees } from "@/lib/format";
import { GIFT_WRAP_FEE, unitPrice, type Coupon } from "@/lib/pricing";
import { DELIVERY, SHOP } from "@/lib/shop-facts";
import type { CartItem } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CouponField } from "./coupon-field";

/**
 * What is being bought and what it costs. Beside the form on a wide screen. On a phone it is
 * one line with the total, which opens, and at the last step (`alwaysOpen`) all of it shows.
 */
export function OrderSidebar({
  items, subtotal, shippingFee, giftFee, codFee, discount, total, totalItems, alwaysOpen,
  appliedCoupon, onApplyCoupon, onRemoveCoupon,
  giftWrap, setGiftWrap, giftMessage, setGiftMessage, className,
}: {
  items: CartItem[];
  subtotal: number; shippingFee: number; giftFee: number; codFee: number;
  discount: number; total: number; totalItems: number;
  alwaysOpen: boolean;
  appliedCoupon: Coupon | null;
  onApplyCoupon: (coupon: Coupon) => void; onRemoveCoupon: () => void;
  giftWrap: boolean; setGiftWrap: (v: boolean) => void;
  giftMessage: string; setGiftMessage: (v: string) => void;
  className?: string;
}) {
  const id = useId();
  const [opened, setOpened] = useState(false);
  const count = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;

  return (
    <section aria-label="Order summary" className={cn("rounded-xl border border-border bg-card", className)}>
      {!alwaysOpen && (
        <button
          type="button"
          aria-expanded={opened}
          aria-controls={id}
          onClick={() => setOpened(!opened)}
          className="flex min-h-14 w-full items-center gap-2 rounded-xl px-4 text-left lg:hidden"
        >
          <span className="text-base font-semibold text-walnut">Your order</span>
          <span className="text-sm text-muted-foreground">{count}</span>
          <ChevronDown className={cn("size-5 text-earth transition-transform", opened && "rotate-180")} aria-hidden="true" />
          <span className="ml-auto text-lg font-bold tabular-nums text-walnut">{rupees(total)}</span>
        </button>
      )}

      <div id={id} className={cn("px-4 pb-4 sm:px-5 sm:pb-5 lg:block", !alwaysOpen && !opened && "hidden")}>
        <div className={cn("items-baseline justify-between gap-3 pt-4 sm:pt-5", alwaysOpen ? "flex" : "hidden lg:flex")}>
          <h2 className="font-heading text-xl text-walnut">Your order</h2>
          <span className="text-sm text-muted-foreground">{count}</span>
        </div>

        <ul className="divide-y divide-border">
          {items.map((item) => {
            const price = unitPrice(item.variant.price, item.subscriptionInterval);
            return (
              <li key={`${item.product.id}-${item.variant.id}-${item.subscriptionInterval ?? "once"}`} className="flex gap-3 py-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                  <ProductImage src={item.product.images?.[0]} alt="" category={item.product.category} sizes="56px" />
                </span>
                <span className="min-w-0 flex-1 text-sm leading-snug">
                  <span className="block font-semibold text-walnut [overflow-wrap:anywhere]">{item.product.name}</span>
                  <span className="mt-0.5 block tabular-nums text-muted-foreground">
                    {packSize(item.variant)}{item.quantity > 1 && <> · {item.quantity} × {rupees(price)}</>}
                  </span>
                  {item.subscriptionInterval === "monthly" && <span className="block text-muted-foreground">Every month</span>}
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-walnut">{rupees(price * item.quantity)}</span>
              </li>
            );
          })}
        </ul>

        <div className="border-t border-border py-1.5">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-walnut">
            <Checkbox checked={giftWrap} onChange={(event) => setGiftWrap(event.target.checked)} />
            <span className="flex-1">Wrap it as a gift</span>
            <span className="font-normal tabular-nums text-muted-foreground">+ {rupees(GIFT_WRAP_FEE)}</span>
          </label>
          {giftWrap && (
            <div className="pb-2">
              <label htmlFor={`${id}-message`} className="mb-1.5 block text-sm font-semibold text-walnut">
                Your message <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id={`${id}-message`}
                value={giftMessage}
                onChange={(event) => setGiftMessage(event.target.value)}
                maxLength={150}
                rows={3}
                aria-describedby={`${id}-left`}
                className="block w-full resize-none rounded-lg border border-walnut/50 bg-card px-3 py-2.5 text-base text-walnut outline-none focus-visible:border-walnut focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <p id={`${id}-left`} className="mt-1 text-xs tabular-nums text-muted-foreground">{giftMessage.length} of 150 letters</p>
            </div>
          )}
          <CouponField coupon={appliedCoupon} subtotal={subtotal} onApply={onApplyCoupon} onRemove={onRemoveCoupon} />
        </div>

        <PriceLines subtotal={subtotal} shippingFee={shippingFee} giftFee={giftFee} codFee={codFee} discount={discount} couponCode={appliedCoupon?.code} total={total} className="border-t border-border pt-3" />
        <p className="mt-1 text-sm text-muted-foreground">Includes all taxes</p>
        <ul className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
          <li className="flex gap-2.5"><Truck className="size-5 shrink-0 text-terracotta" strokeWidth={1.5} aria-hidden="true" /> Arrives in {DELIVERY.time}</li>
          <li className="flex gap-2.5"><RotateCcw className="size-5 shrink-0 text-terracotta" strokeWidth={1.5} aria-hidden="true" /> {DELIVERY.returns} if it is damaged or wrong</li>
          <li className="flex gap-2.5"><Mail className="size-5 shrink-0 text-terracotta" strokeWidth={1.5} aria-hidden="true" /> <span>Questions? <a href={`mailto:${SHOP.email}`} className="underline underline-offset-4 hover:text-walnut">{SHOP.email}</a></span></li>
        </ul>
      </div>
    </section>
  );
}

/** How the total comes about. The cart shows the same lines. */
export function PriceLines({ subtotal, shippingFee, giftFee = 0, codFee = 0, discount, couponCode, total, className }: {
  subtotal: number; shippingFee: number; giftFee?: number; codFee?: number;
  discount: number; couponCode?: string; total: number; className?: string;
}) {
  const lines: [string, string][] = [
    ["Subtotal", rupees(subtotal)],
    ...(discount > 0 ? [[`Discount (${couponCode})`, `−${rupees(discount)}`] as [string, string]] : []),
    ["Delivery", shippingFee === 0 ? "Free" : rupees(shippingFee)],
    ...(giftFee > 0 ? [["Gift wrap", rupees(giftFee)] as [string, string]] : []),
    ...(codFee > 0 ? [["Cash on delivery fee", rupees(codFee)] as [string, string]] : []),
  ];
  return (
    <dl className={cn("space-y-1.5 text-sm", className)}>
      {lines.map(([name, amount]) => (
        <div key={name} className="flex justify-between gap-4 text-muted-foreground">
          <dt>{name}</dt>
          <dd className="tabular-nums text-walnut">{amount}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 pt-1 text-base font-bold text-walnut">
        <dt>Total</dt>
        <dd className="text-xl tabular-nums">{rupees(total)}</dd>
      </div>
    </dl>
  );
}
