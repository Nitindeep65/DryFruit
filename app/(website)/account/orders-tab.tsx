"use client";

import Link from "next/link";
import { ChevronDown, CircleCheck, CircleX, Clock, Loader2, Package, RotateCcw, Truck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { packSize, rupees } from "@/lib/format";
import { useDeliveryTexts } from "@/lib/use-shop-rules";
import { cn } from "@/lib/utils";
import { useOrders, type Order } from "./use-orders";

const statuses: Record<string, { label: string; icon: typeof Clock; className?: string }> = {
  pending: { label: "Order received", icon: Clock },
  processing: { label: "Being packed", icon: Package },
  shipped: { label: "On its way", icon: Truck },
  delivered: { label: "Delivered", icon: CircleCheck, className: "text-sage" },
  cancelled: { label: "Cancelled", icon: CircleX, className: "text-destructive" },
  refunded: { label: "Refunded", icon: RotateCcw },
};

/** An online order starts only when it is paid, so "received" would promise too much. */
const waitsForPayment = (order: Order) =>
  order.orderStatus === "pending" && order.paymentStatus !== "completed" && order.paymentMethod !== "cod";

function statusOf(order: Order) {
  if (waitsForPayment(order)) return { label: "Not paid yet", icon: Clock, className: undefined };
  return statuses[order.orderStatus] ?? { label: order.orderStatus, icon: Package, className: undefined };
}

function paymentOf({ paymentMethod, paymentStatus, orderStatus }: Order) {
  if (paymentStatus === "refunded") return "Refunded";
  if (paymentStatus === "completed") return paymentMethod === "cod" ? "Paid in cash" : "Paid online";
  if (paymentMethod === "cod") return "Cash on delivery";
  return orderStatus === "cancelled" ? "Not paid" : "Not paid yet";
}

interface OrdersTabProps {
  /** Kept by the page, so an opened order stays open while the customer looks at another tab. */
  expandedOrder: string | null;
  setExpandedOrder: (orderNumber: string | null) => void;
}

export function OrdersTab({ expandedOrder, setExpandedOrder }: OrdersTabProps) {
  const { orders, loading, error, refreshing, refresh, newOrdersCount } = useOrders();

  return (
    <div>
      <h2 className="font-heading text-2xl text-walnut">Your orders</h2>

      {newOrdersCount > 0 && (
        <p role="status" className="mt-3 flex items-center gap-2 text-sm font-semibold text-sage">
          <CircleCheck className="size-4" aria-hidden="true" /> {newOrdersCount} new {newOrdersCount === 1 ? "order" : "orders"}
        </p>
      )}

      {loading && (
        <p role="status" className="flex items-center gap-2 py-12 text-base text-muted-foreground">
          <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Loading your orders…
        </p>
      )}

      {error && (
        <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-card p-4">
          <p className="text-base text-destructive">{error}</p>
          <Button variant="quiet" size="touch" onClick={refresh} disabled={refreshing}>{refreshing ? "Trying…" : "Try again"}</Button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="mt-3">
          <p className="text-base leading-relaxed text-muted-foreground">You have not ordered yet. Once you do, the order and where it is show up here.</p>
          <Link href="/shop" className={cn(buttonVariants({ variant: "cta", size: "xl" }), "mt-6 w-full sm:w-auto")}>Go to the shop</Link>
        </div>
      )}

      {/* Stays when a later check fails */}
      {orders.length > 0 && (
        <ul className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {orders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              open={expandedOrder === order.orderNumber}
              onToggle={() => setExpandedOrder(expandedOrder === order.orderNumber ? null : order.orderNumber)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderRow({ order, open, onToggle }: { order: Order; open: boolean; onToggle: () => void }) {
  const { time } = useDeliveryTexts();
  const { label, icon: Icon, className } = statusOf(order);
  // The shop stores fees as products, so what is missing to the total is the coupon.
  const discount = order.subtotal + order.shippingCost - order.total;
  const address = order.shippingAddress;
  const detailsId = `order-${order.id}`;
  const onItsWay = ["pending", "processing", "shipped"].includes(order.orderStatus) && !waitsForPayment(order);

  return (
    <li>
      <button type="button" aria-expanded={open} aria-controls={detailsId} onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left hover:bg-walnut/5 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-5">
        <span className="min-w-0 flex-1">
          <span className={cn("flex items-center gap-1.5 text-base font-semibold text-walnut", className)}><Icon className="size-4 shrink-0" aria-hidden="true" /> {label}</span>
          <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
            {new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            <span className="block sm:ml-2 sm:inline">{order.orderNumber}</span>
          </span>
        </span>
        <span className="shrink-0 text-base font-bold tabular-nums text-walnut">{rupees(order.total)}</span>
        <ChevronDown className={cn("size-5 shrink-0 text-earth transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>

      {open && (
        <div id={detailsId} className="border-t border-border px-4 pb-5 sm:px-5">
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 py-3 text-sm leading-snug">
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  <span className="font-semibold text-walnut">{item.productName}</span>
                  {item.variantDetails && <span className="block text-muted-foreground">{packSize(item.variantDetails)} × {item.quantity}</span>}
                </span>
                <span className="shrink-0 tabular-nums text-walnut">{rupees(item.total)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t border-border pt-3 text-sm">
            {discount > 0 && <Line name="Discount" value={`−${rupees(discount)}`} />}
            <Line name="Delivery" value={order.shippingCost === 0 ? "Free" : rupees(order.shippingCost)} />
            <Line name="Total" value={<span className="font-bold">{rupees(order.total)}</span>} />
            <Line name="Payment" value={paymentOf(order)} />
          </dl>
          {address?.line1 && (
            <div className="mt-4 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              <h3 className="font-semibold text-walnut">Delivery address</h3>
              <p>{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
              <p>{[address.city, address.state].filter(Boolean).join(", ")} {address.pincode}</p>
              {onItsWay && <p className="mt-1">Orders arrive in {time}.</p>}
            </div>
          )}
          <Link href={`/track?order=${order.orderNumber}`} className={cn(buttonVariants({ variant: "quiet", size: "touch" }), "mt-5 w-full sm:w-auto")}>Track this order</Link>
        </div>
      )}
    </li>
  );
}

function Line({ name, value }: { name: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-muted-foreground">
      <dt>{name}</dt>
      <dd className="tabular-nums text-walnut">{value}</dd>
    </div>
  );
}
