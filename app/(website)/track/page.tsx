"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Copy, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Container, PageHeader, TextLink } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { courierPage } from "@/lib/couriers";
import { rupees } from "@/lib/format";
import { useDeliveryTexts, useShopRules } from "@/lib/use-shop-rules";
import { cn } from "@/lib/utils";

/** The answer of /api/orders/track. Amounts are in paise. */
interface TrackedOrder {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  shippingAddress: { city: string; state: string };
  items: { productName: string; quantity: number; price: number }[];
  courierPartner?: string | null;
  trackingNumber?: string | null;
}

const steps = [
  { status: "pending", label: "Order received", text: "We have your order. If you chose to pay online, we start as soon as the payment has arrived." },
  { status: "processing", label: "Being packed", text: "We are packing your order." },
  { status: "shipped", label: "On its way", text: "The courier has your parcel." },
  { status: "delivered", label: "Delivered", text: "Your parcel has arrived." },
];

function titleOf(status: string) {
  if (status === "cancelled") return "This order was cancelled";
  if (status === "refunded") return "Refunded";
  return steps.find((step) => step.status === status)?.label ?? status;
}

type Problem = "empty" | "not found" | "no answer";

function TrackFromLink() {
  // An order link opens the page with the number filled in. A new link starts again.
  const orderParam = useSearchParams().get("order")?.toUpperCase() ?? "";
  return <TrackOrder key={orderParam} initialNumber={orderParam} />;
}

function TrackOrder({ initialNumber }: { initialNumber: string }) {
  const { email } = useShopRules();
  const [orderNumber, setOrderNumber] = useState(initialNumber);
  const [loading, setLoading] = useState(Boolean(initialNumber));
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const field = useRef<HTMLInputElement>(null);

  const track = useCallback(async (number: string) => {
    setLoading(true);
    setProblem(null);
    setOrder(null);
    try {
      const response = await fetch(`/api/orders/track?orderNumber=${encodeURIComponent(number)}`);
      const data = await response.json();
      if (data.success && data.order) setOrder(data.order);
      else setProblem(response.status === 404 || response.status === 400 ? "not found" : "no answer");
    } catch {
      setProblem("no answer");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialNumber) return;
    const timer = setTimeout(() => track(initialNumber), 0);
    return () => clearTimeout(timer);
  }, [initialNumber, track]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    // Copied numbers often bring spaces along.
    const number = orderNumber.replace(/\s/g, "");
    setOrderNumber(number);
    if (number) return track(number);
    setOrder(null);
    setProblem("empty");
    field.current?.focus();
  };

  return (
    <>
      <PageHeader title="Track your order" trail={[{ label: "Track an order" }]}>
        <form onSubmit={submit} noValidate className="festive-card mt-6 max-w-xl">
          <label htmlFor="order-number" className="mb-1.5 block text-base font-semibold text-walnut">Order number</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              ref={field}
              id="order-number"
              value={orderNumber}
              onChange={(event) => { setOrderNumber(event.target.value.toUpperCase()); setProblem(null); }}
              placeholder="VN-7K3QF9XW2M"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="search"
              aria-invalid={problem === "empty" || problem === "not found"}
              aria-describedby={problem ? "order-number-problem" : "order-number-hint"}
              className="h-12 border-walnut/50 bg-card px-3.5 text-base text-walnut md:text-base focus-visible:border-walnut sm:flex-1"
            />
            <Button type="submit" variant="cta" size="xl" disabled={loading}>
              {loading ? <><Loader2 className="animate-spin" /> Looking…</> : "Track order"}
            </Button>
          </div>
          {problem ? (
            <div id="order-number-problem" role="alert" className="mt-3 text-base leading-relaxed">
              {problem === "empty" && <p className="text-destructive">Enter your order number.</p>}
              {problem === "not found" && (
                <>
                  <p className="font-semibold text-destructive">We cannot find an order with this number.</p>
                  <p className="mt-1 text-walnut">
                    Compare it with your receipt: VN, a dash, then 10 letters and digits. You also find it under{" "}
                    <Link href="/account?tab=orders" className="underline underline-offset-4">your orders</Link>, or write to{" "}
                    <a href={`mailto:${email}`} className="underline underline-offset-4">{email}</a>.
                  </p>
                </>
              )}
              {problem === "no answer" && <p className="text-destructive">We could not look it up just now. Check your connection and try again.</p>}
            </div>
          ) : (
            <p id="order-number-hint" className="mt-2 text-sm text-muted-foreground">It is on your receipt and under your orders, and starts with VN.</p>
          )}
        </form>
      </PageHeader>

      <Container className="min-h-[30svh] py-8 sm:py-12">
        <p role="status" className="sr-only">{order && `Order found: ${titleOf(order.orderStatus)}`}</p>
        {order ? <OrderStatus order={order} /> : !loading && <TextLink href="/account?tab=orders" className="text-base">See all my orders</TextLink>}
      </Container>
    </>
  );
}

function OrderStatus({ order }: { order: TrackedOrder }) {
  const { time } = useDeliveryTexts();
  const { orderStatus, paymentStatus, courierPartner, trackingNumber } = order;
  const page = courierPage(courierPartner);
  const ended = orderStatus === "cancelled" || orderStatus === "refunded";
  const current = steps.findIndex(({ status }) => status === orderStatus);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(trackingNumber ?? "");
      toast.success("Tracking number copied");
    } catch {
      toast.error("Could not copy it. Press and hold the number instead.");
    }
  };

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section aria-labelledby="order-status">
        <h2 id="order-status" className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">
          {titleOf(orderStatus)}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">
          Order <span className="whitespace-nowrap">{order.orderNumber}</span>, placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
        </p>

        {ended ? (
          <p className="mt-4 max-w-xl text-base leading-relaxed text-walnut">
            {paymentStatus === "refunded" || orderStatus === "refunded"
              ? "Your payment was sent back. Banks can need a few days to show it."
              : "If you have paid for it, or did not expect this, write to us and mention the order number."}
          </p>
        ) : (
          <>
            {orderStatus !== "delivered" && <p className="mt-1 text-base text-muted-foreground">Orders arrive in {time}.</p>}
            <ol className="mt-7">
              {steps.map(({ status, label, text }, index) => {
                const done = index < current || orderStatus === "delivered";
                const now = index === current;
                const last = index === steps.length - 1;
                return (
                  <li key={status} aria-current={now ? "step" : undefined} className="relative flex gap-4 pb-7 last:pb-0">
                    {!last && <span className={cn("absolute bottom-0 left-[0.8125rem] top-7 w-0.5", index < current ? "bg-sage" : "bg-border")} aria-hidden="true" />}
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full border-2",
                        done ? "border-sage bg-sage text-white" : now ? "border-sage bg-card" : "border-walnut/25 bg-background"
                      )}
                      aria-hidden="true"
                    >
                      {done ? <Check className="size-4" strokeWidth={2.5} /> : now && <span className="size-2.5 rounded-full bg-sage" />}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className={cn("text-base leading-snug", now ? "font-semibold text-walnut" : done ? "text-walnut" : "text-muted-foreground")}>
                        {label}<span className="sr-only">{now ? ", now" : done ? ", done" : ", not yet"}</span>
                      </p>
                      {now && <p className="mt-1 max-w-md text-base leading-relaxed text-muted-foreground">{text}</p>}
                      {now && status === "shipped" && trackingNumber && (
                        <div className="mt-2 flex max-w-md flex-wrap items-center gap-x-3 text-base text-walnut">
                          <span className="[overflow-wrap:anywhere]">{courierPartner ? `${courierPartner}: ` : "Tracking number: "}<span className="font-semibold">{trackingNumber}</span></span>
                          <button type="button" onClick={copy} className="inline-flex h-11 items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
                            <Copy className="size-4" aria-hidden="true" /> Copy
                          </button>
                          {page && (
                            <a href={page} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
                              Follow it at {courierPartner} <ExternalLink className="size-4" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        )}
        <TextLink href="/support" className="mt-6 text-base">Something is wrong with this order</TextLink>
      </section>

      <section aria-label="What was ordered" className="self-start rounded-xl border border-border bg-card p-4 sm:p-5">
        <h2 className="font-heading text-xl text-walnut">What was ordered</h2>
        <ul className="mt-1 divide-y divide-border">
          {order.items.map((item, index) => (
            <li key={index} className="flex justify-between gap-4 py-3 text-sm leading-snug">
              <span className="min-w-0 font-semibold text-walnut [overflow-wrap:anywhere]">
                {item.productName}{item.quantity > 1 && <span className="font-normal text-muted-foreground"> × {item.quantity}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-walnut">{rupees((item.price * item.quantity) / 100)}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between gap-4 border-t border-border pt-3 text-base font-bold text-walnut">
          Total <span className="text-xl tabular-nums">{rupees(order.total / 100)}</span>
        </p>
        <p className="text-sm text-muted-foreground">With delivery and any discount</p>

        <h2 className="mt-5 font-heading text-xl text-walnut">Going to</h2>
        <p className="mt-1 text-base text-walnut">{[order.shippingAddress.city, order.shippingAddress.state].filter(Boolean).join(", ") || "Not known yet"}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">The full address is hidden here. Sign in to see it under your orders.</p>
      </section>
    </div>
  );
}

export default function TrackOrderPage() {
  // Without an order link the page is the same, so it shows at once.
  return <Suspense fallback={<TrackOrder initialNumber="" />}><TrackFromLink /></Suspense>;
}
