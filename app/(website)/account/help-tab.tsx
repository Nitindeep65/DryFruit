import { Mail } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DELIVERY, SHOP, enquiryLink } from "@/lib/shop-facts";
import { cn } from "@/lib/utils";
import { LinkList } from "./settings-tab";

const topics = [
  { href: "/track", label: "Track an order", text: "With the order number, for example from your receipt" },
  { href: "/terms#shipping", label: "Delivery", text: `Orders arrive in ${DELIVERY.time}` },
  { href: "/terms#returns", label: "Returns and refunds", text: DELIVERY.returns },
  { href: "/terms#cancellation", label: "Cancel an order", text: "Until when it is possible" },
  { href: "/support", label: "All questions", text: "Payment, storage and more" },
];

export function HelpTab() {
  return (
    <div>
      <h2 className="font-heading text-2xl text-walnut">Need help fast?</h2>
      <p className="mt-2 text-base leading-relaxed text-muted-foreground">Write to us and mention your order number. Pictures help when something arrived damaged or wrong.</p>
      <a href={enquiryLink("Help with my order", "My order number: ")} className={cn(buttonVariants({ variant: "cta", size: "xl" }), "mt-5 w-full px-4 sm:w-auto")}>
        <Mail /> {SHOP.email}
      </a>
      <LinkList links={topics} />
    </div>
  );
}
