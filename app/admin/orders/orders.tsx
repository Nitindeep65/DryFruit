"use client";

import { useState } from "react";
import { ChevronRight, CreditCard, Download, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { downloadCsv } from "@/lib/csv";
import { todayInIndia } from "@/lib/festivals";
import { rupees } from "@/lib/format";
import { isToPack, paymentWords, stageOf, STAGES, type Stage } from "@/lib/order-stage";
import { cn } from "@/lib/utils";
import { askAdmin } from "../admin-fetch";
import { number, PageTitle, Problem } from "../parts";
import { StageTag } from "../stage-tag";
import { useToPack } from "../to-pack";
import { addressLines, customerOf, fees, nextStep, placedOn, products, sizeOf, type Order, type OrderChange } from "./order";
import { OrderDetails } from "./order-details";
import { OrderSlip } from "./order-slip";
import { allOrders, send, useOrders } from "./use-orders";

export function Orders({ start }: { start: { stage: Stage | null; search: string } }) {
  const [stage, setStage] = useState(start.stage);
  const [search, setSearch] = useState(start.search);
  const { list, problem, loading, again, older } = useOrders({ stage, search });
  const [open, setOpen] = useState<Order | null>(null);
  const [slip, setSlip] = useState<Order | null>(null);
  const [busy, setBusy] = useState<"payments" | "export" | null>(null);
  const [confirm, question] = useConfirm();

  const checkPayments = async () => {
    setBusy("payments");
    try {
      const data = await askAdmin<{ message: string; problemOrders: string[] }>("/api/admin/sync-razorpay-orders", send("POST"));
      if (data.problemOrders.length) toast.warning(data.message, { duration: Infinity, closeButton: true });
      else toast.success(data.message);
    } catch (error) {
      toast.error((error as Error).message);
    }
    setBusy(null);
    await again();
  };

  const change = async (order: Order, { status, parcel }: OrderChange, done: string) => {
    if (status === "cancelled") {
      const sure = await confirm({
        title: "Cancel this order?",
        text: `Order ${order.orderNumber} of ${customerOf(order)} is not sent. ${order.paymentStatus === "completed" ? "It is paid, and this does not give the money back: do that at Razorpay." : "The customer sees it as cancelled."}`,
        action: "Cancel the order",
      });
      if (!sure) return;
    }
    try {
      await askAdmin("/api/admin/orders", send("PATCH", { orderId: order.id, status, parcel }));
      if (status) useToPack.getState().moved(stageOf(order), stageOf({ ...order, orderStatus: status }));
      toast.success(`${customerOf(order)}’s order ${done}`);
      // The window stays open for the next step, also when the order has left the list behind it.
      setOpen((now) => (now?.id === order.id ? { ...now, ...(status && { orderStatus: status }), ...parcel } : now));
    } catch (error) {
      toast.error((error as Error).message);
    }
    await again();
  };

  const remove = async (order: Order) => {
    const sure = await confirm({
      title: "Delete this order for good?",
      text: `Order ${order.orderNumber} of ${customerOf(order)}, ${rupees(order.total / 100)}, disappears from your books and cannot be brought back. No money is given back by this.`,
      action: "Delete the order",
    });
    if (!sure) return;
    try {
      await askAdmin(`/api/admin/orders?orderId=${order.id}`, { method: "DELETE" });
      useToPack.getState().moved(stageOf(order), null);
      setOpen(null);
      toast.success("The order is deleted");
    } catch (error) {
      toast.error((error as Error).message);
    }
    await again();
  };

  const print = (order: Order) => {
    setSlip(order);
    setTimeout(() => window.print(), 150); // after the slip is drawn
  };

  const orders = list?.orders ?? [];
  const save = async () => {
    setBusy("export");
    try {
      const every = await allOrders({ stage, search });
      downloadCsv(`valleynuts-orders-${todayInIndia()}`, [
        ["Order", "Placed", "Customer", "Email", "Phone", "Address", "Products", "Subtotal", "Delivery", "Discount", "Total", "Payment", "Status", "Courier", "Tracking number"],
        ...every.map((order) => [
          order.orderNumber, placedOn(order, { dateStyle: "medium", timeStyle: "short" }), customerOf(order), order.guestEmail ?? "", order.guestPhone ?? "", addressLines(order).join(", "),
          [...products(order), ...fees(order)].map((item) => `${item.quantity} x ${item.productName}${sizeOf(item) ? ` ${sizeOf(item)}` : ""}`).join("; "),
          order.subtotal / 100, (order.shippingCost ?? 0) / 100, (order.discountAmount ?? 0) / 100, order.total / 100, paymentWords(order), STAGES[stageOf(order)], order.courierName ?? "", order.trackingNumber ?? "",
        ]),
      ]);
    } catch (error) {
      toast.error((error as Error).message);
    }
    setBusy(null);
  };

  const all = list ? Object.values(list.counts).reduce((sum, count) => sum + count, 0) : 0;
  const chips: { value: Stage | null; label: string; count: number }[] = [
    { value: null, label: "All", count: all },
    ...(Object.keys(STAGES) as Stage[]).map((value) => ({ value, label: STAGES[value], count: list?.counts[value] ?? 0 })),
  ];

  return (
    <>
      <div className="space-y-5 print:hidden">
        <PageTitle title="Orders" text="Press an order to see what to pack and where to send it.">
          <Button variant="quiet" size="touch" className="bg-card" onClick={checkPayments} disabled={busy !== null}><CreditCard /> {busy === "payments" ? "Checking…" : "Check payments"}</Button>
          <Button variant="quiet" size="touch" className="bg-card" onClick={save} disabled={orders.length === 0 || busy !== null}><Download /> {busy === "export" ? "Exporting…" : "Export"}</Button>
          <Button variant="quiet" size="icon-touch" className="bg-card" aria-label="Load the list again" onClick={again} disabled={loading}><RefreshCw className={cn(loading && "animate-spin")} /></Button>
        </PageTitle>

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-earth" aria-hidden="true" />
          <Input type="search" aria-label="Search the orders" placeholder="Name, phone, city or order number" value={search} onChange={(event) => setSearch(event.target.value)} className="h-12 bg-card pl-11 text-base md:text-base" />
        </div>

        <div role="group" aria-label="Which orders" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          {chips.map(({ value, label, count }) => (
            <button
              key={label}
              type="button"
              aria-pressed={stage === value}
              onClick={() => setStage(value)}
              className={cn("inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold", stage === value ? "border-walnut bg-walnut text-white" : "border-border bg-card text-walnut hover:border-walnut/50")}
            >
              {label} <span className={cn("tabular-nums", stage === value ? "text-cream/80" : "text-muted-foreground")}>{list ? number(count) : "–"}</span>
            </button>
          ))}
        </div>

        {problem ? <Problem text={problem} onRetry={again} /> : !list ? (
          <p role="status" className="py-10 text-center text-base text-muted-foreground">Loading the orders…</p>
        ) : orders.length === 0 ? (
          <p className="rounded-xl border border-border bg-card p-6 text-base text-muted-foreground">
            {search.trim() || stage ? "No orders like this. Press “All” or empty the search field to see the rest." : "No orders yet. They appear here as soon as someone buys."}
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {orders.map((order) => <OrderRow key={order.id} order={order} onOpen={() => setOpen(order)} />)}
          </ul>
        )}
        {list?.hasMore && !problem && (
          <Button variant="quiet" size="xl" className="w-full bg-card" onClick={older} disabled={loading}>{loading ? "Loading…" : "Show older orders"}</Button>
        )}
      </div>

      <OrderDetails order={open} question={question} onClose={() => setOpen(null)} usualCourier={list?.usualCourier ?? null} onChange={change} onPrint={print} onDelete={remove} />
      {slip && <OrderSlip order={slip} />}
    </>
  );
}

function OrderRow({ order, onOpen }: { order: Order; onOpen: () => void }) {
  const stage = stageOf(order);
  const what = products(order).map((item) => `${item.quantity} × ${item.productName}${sizeOf(item) ? `, ${sizeOf(item)}` : ""}`);
  const payment = paymentWords(order);
  const next = nextStep[stage];
  return (
    <li>
      <button type="button" onClick={onOpen} className={cn("flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-walnut/3 focus-visible:-outline-offset-2 sm:gap-5 sm:px-5", stage === "cancelled" && "text-muted-foreground")}>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-base font-semibold text-walnut">{customerOf(order)}</span>
            <StageTag stage={stage} />
          </span>
          <span className="mt-1 block text-base text-walnut [overflow-wrap:anywhere]">{what.slice(0, 2).join(" + ")}{what.length > 2 && ` + ${what.length - 2} more`}</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">{[placedOn(order), order.shippingAddress?.city, order.orderNumber].filter(Boolean).join(" · ")}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-lg font-bold tabular-nums text-walnut">{rupees(order.total / 100)}</span>
          <span className={cn("block text-sm", payment.startsWith("Paid, check") ? "font-semibold text-destructive" : "text-muted-foreground")}>{payment}</span>
          {isToPack(order) && next && <span className="mt-1 hidden text-sm font-semibold text-terracotta sm:block">{next.label}</span>}
        </span>
        <ChevronRight className="size-5 shrink-0 text-earth" aria-hidden="true" />
      </button>
    </li>
  );
}
