import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { MessageScreen, ScreenTitle } from "./form-parts";

/** For an order that turned out to be placed already, when there is no receipt to show. */
export function PlacedScreen({ orderNumber, paid, onContinue }: { orderNumber: string; paid: boolean; onContinue?: () => void }) {
  return (
    <MessageScreen>
      <CircleCheck className="mb-4 size-9 text-sage" strokeWidth={1.5} aria-hidden="true" />
      <ScreenTitle>{paid ? "Your payment has arrived" : "Your earlier order is placed"}</ScreenTitle>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        {paid ? "We received the money for order" : "We already have your order"}{" "}
        <span className="whitespace-nowrap font-semibold text-walnut">{orderNumber}</span>.{" "}
        {paid ? "You do not need to pay again." : "We did not place another one. To change it, please contact us."}
      </p>
      <div className="mt-7 flex flex-col gap-3">
        <Link href={`/track?order=${orderNumber}`} className={buttonVariants({ variant: "cta", size: "xl" })}>Track this order</Link>
        <Link href="/account?tab=orders" className={buttonVariants({ variant: "quiet", size: "xl" })}>See my orders</Link>
        {onContinue && <Button variant="quiet" size="xl" onClick={onContinue}>Order what is in my cart</Button>}
      </div>
    </MessageScreen>
  );
}
