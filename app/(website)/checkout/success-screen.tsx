"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Printer } from "lucide-react";
import { useFestival } from "@/components/festival/use-festival";
import { Button, buttonVariants } from "@/components/ui/button";
import { packSize, rupees } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import { SHOP } from "@/lib/shop-facts";
import { useDeliveryTexts } from "@/lib/use-shop-rules";
import { cn } from "@/lib/utils";
import { ScreenTitle } from "./form-parts";
import type { CompletedOrder } from "./types";

/**
 * The order is placed. The receipt is the only part that prints: app/globals.css
 * styles `print-cardboard-container` and `print-receipt-paper` and hides `print-hidden`.
 */
export function SuccessScreen({
  orderNumber, items, shipping, payment,
  subtotal, shippingFee, giftFee, codFee, discount, total, couponCode,
}: CompletedOrder) {
  const [placedAt] = useState(() => new Date().toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" }));
  const { time } = useDeliveryTexts();
  const festival = useFestival();
  const cash = payment.method === "cod";

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-14 print:max-w-none print:p-0">
      <div className="print-hidden">
        {festival && (
          <div className="festive mb-7 overflow-hidden rounded-xl bg-sand pb-4 text-center">
            <div aria-hidden="true" className="garland" />
            <p className="mt-2 flex items-center justify-center gap-2 px-4 font-semibold text-walnut sm:text-lg"><span aria-hidden="true" className="festival-mark size-9 shrink-0" /> {festival.greeting}</p>
          </div>
        )}
        <CircleCheck className="mb-4 size-9 text-sage" strokeWidth={1.5} aria-hidden="true" />
        <ScreenTitle>Thank you, your order is placed</ScreenTitle>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {cash ? `Please keep ${rupees(total)} in cash ready for the courier.` : "Your payment has reached us."} The parcel arrives in {time}.
        </p>
        <Link href={`/track?order=${orderNumber}`} className={cn(buttonVariants({ variant: "cta", size: "xl" }), "mt-6 w-full")}>Track this order</Link>
      </div>

      <div className="print-cardboard-container mt-8">
        <div className="print-receipt-paper overflow-hidden rounded-xl border border-border bg-card">
          <div className="khatamband h-6 border-b border-border print:hidden" aria-hidden="true" />
          <div className="p-5 sm:p-7 print:p-0">
            <p className="text-sm text-muted-foreground">{SHOP.name}</p>
            <h2 className="font-heading text-2xl text-walnut">Order Receipt</h2>

            <dl className="mt-4 space-y-1.5 text-sm">
              <Row name="Order number" value={<span className="font-semibold">{orderNumber}</span>} />
              <Row name="Placed on" value={placedAt} />
              <Row name="Payment" value={cash ? "Cash on delivery" : "Online, through Razorpay"} />
            </dl>

            <ul className="mt-4 divide-y divide-border border-y border-border text-sm">
              {items.map((item) => (
                <li key={`${item.product.id}-${item.variant.id}-${item.subscriptionInterval ?? "once"}`} className="flex justify-between gap-4 py-3">
                  <span className="min-w-0 leading-snug [overflow-wrap:anywhere]">
                    <span className="font-semibold text-walnut">{item.product.name}</span>
                    <span className="block text-muted-foreground">
                      {packSize(item.variant)} × {item.quantity}
                      {item.subscriptionInterval === "monthly" && ", every month"}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-walnut">{rupees(unitPrice(item.variant.price, item.subscriptionInterval) * item.quantity)}</span>
                </li>
              ))}
            </ul>

            {/* The names are in capitals like on a till receipt. */}
            <dl className="mt-4 space-y-1.5 text-sm [&_dt]:uppercase">
              <Row name="Subtotal" value={rupees(subtotal)} />
              {discount > 0 && <Row name={`Discount (${couponCode})`} value={`−${rupees(discount)}`} />}
              <Row name="Delivery" value={shippingFee === 0 ? "Free" : rupees(shippingFee)} />
              {giftFee > 0 && <Row name="Gift wrap" value={rupees(giftFee)} />}
              {codFee > 0 && <Row name="Cash on delivery fee" value={rupees(codFee)} />}
              <div className="flex items-baseline justify-between gap-4 pt-1 font-bold text-walnut">
                <dt>Total</dt>
                <dd className="text-xl tabular-nums">{rupees(total)}</dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              <h3 className="font-semibold text-walnut">Delivery address</h3>
              <p>{shipping.name}</p>
              <p>{shipping.address}</p>
              {shipping.landmark && <p>{shipping.landmark}</p>}
              <p>{shipping.city}, {shipping.state} {shipping.pincode}</p>
              {shipping.phone && <p>{shipping.phone}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="print-hidden mt-5 grid gap-3 sm:grid-cols-3">
        <Button variant="quiet" size="xl" className="px-3" onClick={() => window.print()}><Printer /> Print receipt</Button>
        <Link href="/account?tab=orders&from=checkout" className={cn(buttonVariants({ variant: "quiet", size: "xl" }), "px-3")}>My orders</Link>
        <Link href="/shop" className={cn(buttonVariants({ variant: "quiet", size: "xl" }), "px-3")}>Back to the shop</Link>
      </div>
    </div>
  );
}

function Row({ name, value }: { name: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-muted-foreground">
      <dt className="shrink-0">{name}</dt>
      <dd className="text-right tabular-nums text-walnut">{value}</dd>
    </div>
  );
}
