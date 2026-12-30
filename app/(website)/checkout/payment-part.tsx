"use client";

import { CreditCard, Landmark, Smartphone, type LucideIcon } from "lucide-react";
import { Radio } from "@/components/ui/checkbox";
import { rupees } from "@/lib/format";
import { useShopRules } from "@/lib/use-shop-rules";
import type { PaymentMethod } from "./types";

export function PaymentChoice({ selected, onSelect, onlineTotal }: {
  selected: PaymentMethod; onSelect: (method: PaymentMethod) => void;
  /** What the order costs without the fee for cash. */
  onlineTotal: number;
}) {
  const { cashOnDelivery, codFee } = useShopRules();
  const options: { method: PaymentMethod; name: string; text: string; total: number; ways: [icon: LucideIcon, name: string][] }[] = [
    { method: "razorpay", name: "Pay online", text: "UPI, cards or net banking, through Razorpay", total: onlineTotal, ways: [[Smartphone, "UPI"], [CreditCard, "Card"], [Landmark, "Bank"]] },
    ...(cashOnDelivery ? [{ method: "cod" as const, name: "Cash on Delivery (COD)", text: `${codFee ? `${rupees(codFee)} extra. ` : ""}Pay in cash when the parcel arrives.`, total: onlineTotal + codFee, ways: [] }] : []),
  ];

  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-walnut/25 bg-card">
      {options.map(({ method, name, text, total, ways }) => (
        <label key={method} className="flex cursor-pointer items-start gap-3 p-4 transition-colors has-checked:bg-sand/60 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring sm:gap-4 sm:p-5">
          <Radio name="payment-method" value={method} checked={selected === method} onChange={() => onSelect(method)} />
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold text-walnut">{name}</span>
            <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{text}</span>
            <span aria-hidden="true" className="mt-3 flex flex-wrap gap-1.5 empty:hidden sm:gap-2">
              {ways.map(([Icon, way]) => <span key={way} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2 text-sm sm:px-2.5 text-walnut"><Icon className="size-4 text-terracotta" strokeWidth={1.75} /> {way}</span>)}
            </span>
          </span>
          <span className="shrink-0 text-base font-bold tabular-nums text-walnut">{rupees(total)}</span>
        </label>
      ))}
    </div>
  );
}
