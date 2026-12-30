import { Banknote, PackageCheck, RotateCcw, Truck } from "lucide-react";
import { rupees } from "@/lib/format";
import { SHOP } from "@/lib/shop-facts";
import { deliveryTexts, isAlwaysFree, type ShopRules } from "@/lib/shop-rules";
import { Container } from "@/components/site/section";
import css from "./home.module.css";

function promisesOf(rules: ShopRules) {
  const { time, cod, returns } = deliveryTexts(rules);
  return [
    { icon: Truck, title: isAlwaysFree(rules) ? "Free delivery" : `Free from ${rupees(rules.freeDeliveryFrom)}`, text: `Arrives in ${time}` },
    { icon: Banknote, title: cod ? "UPI, card or cash" : "UPI, card or net banking", text: cod ?? "Paid online through Razorpay" },
    { icon: RotateCcw, title: returns, text: "Damaged or wrong? Write to us" },
    { icon: PackageCheck, title: "Packed with care", text: SHOP.foodSafety },
  ];
}

/** What a shopper wants to know before looking any further, in one row under the picture. */
export function Promises({ rules }: { rules: ShopRules }) {
  return (
    <section aria-label="Delivery, payment and returns" className="border-b border-border bg-card">
      <Container>
        <ul className="grid grid-cols-2 gap-x-4 lg:grid-cols-4 lg:divide-x lg:divide-border">
          {promisesOf(rules).map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 py-4 lg:px-6 lg:py-6 lg:first:pl-0 lg:last:pr-0">
              <Icon className={`${css.draws} mt-0.5 size-6 shrink-0 text-terracotta lg:size-7`} strokeWidth={1.5} />
              <span className="min-w-0">
                <span className="block text-[0.9375rem] font-semibold leading-snug text-walnut">{title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
