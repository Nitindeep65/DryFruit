"use client";

import { useState } from "react";
import { Mail, Phone, Printer, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SelectField } from "@/components/ui/select-field";
import { rupees } from "@/lib/format";
import { isToPack, needsRefundCheck, paymentWords, stageOf } from "@/lib/order-stage";
import { cn } from "@/lib/utils";
import { StageTag } from "../stage-tag";
import { addressLines, customerOf, fees, mailLink, nextStep, placedOn, products, sizeOf, statuses, type Order, type OrderChange } from "./order";
import { ParcelForm } from "./parcel-form";

type Props = {
  order: Order | null;
  /** The question that may be asked over the window. Inside it, so that Escape closes only the question. */
  question: React.ReactNode;
  onClose: () => void;
  usualCourier: string | null;
  onChange: (order: Order, change: OrderChange, done: string) => Promise<void>;
  onPrint: (order: Order) => void;
  onDelete: (order: Order) => void;
};

/** What to pack, where to send it, and the next step. */
export function OrderDetails({ order, question, onClose, ...actions }: Props) {
  return (
    <Dialog open={order !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      {order && (
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto bg-card p-5 text-base sm:max-w-xl sm:p-6 print:hidden">
          <Details key={order.id} order={order} {...actions} />
        </DialogContent>
      )}
      {question}
    </Dialog>
  );
}

function Details({ order, usualCourier, onChange, onPrint, onDelete }: Omit<Props, "order" | "question" | "onClose"> & { order: Order }) {
  // A second press while the first is on its way would take the next step too.
  const [busy, setBusy] = useState(false);
  const change = async (what: OrderChange, done: string) => {
    setBusy(true);
    await onChange(order, what, done);
    setBusy(false);
  };
  const stage = stageOf(order);
  const next = nextStep[stage];
  const phone = order.guestPhone?.replace(/[^\d+]/g, "");
  return (
    <>
      <DialogHeader>
        <DialogTitle className="pr-8 font-heading text-2xl font-normal text-walnut">{customerOf(order)}</DialogTitle>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground"><StageTag stage={stage} /> {order.orderNumber} · {placedOn(order)}</div>
      </DialogHeader>

      {stage === "unpaid" && <p className="rounded-lg bg-muted px-3.5 py-3 text-base text-walnut">The money has not come, so do not send this. If the customer says they have paid, press “Check payments” on the list.</p>}
      {needsRefundCheck(order) && <p className="rounded-lg border border-destructive/40 px-3.5 py-3 text-base text-walnut">This order was cancelled, but it is paid. Look at Razorpay whether the money went back{order.razorpayPaymentId ? `, payment ${order.razorpayPaymentId}` : ""}.</p>}

      <section>
        <h3 className="text-sm font-semibold text-muted-foreground">{isToPack(order) ? "To pack" : "Products"}</h3>
        <ul className="mt-1 divide-y divide-border border-y border-border">
          {products(order).map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3">
              <span className="min-w-0 text-walnut"><strong className="font-semibold tabular-nums">{item.quantity} ×</strong> {item.productName}{sizeOf(item) && <span className="block text-sm text-muted-foreground">{sizeOf(item)} each</span>}</span>
              <span className="shrink-0 tabular-nums text-walnut">{rupees(item.total / 100)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 text-base text-muted-foreground [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&_dd]:shrink-0 [&_dd]:tabular-nums">
          {fees(order).map((fee) => <div key={fee.id}><dt className="[overflow-wrap:anywhere]">{fee.productName}</dt><dd>{rupees(fee.total / 100)}</dd></div>)}
          {(order.discountAmount ?? 0) > 0 && <div><dt>Discount</dt><dd>−{rupees(order.discountAmount! / 100)}</dd></div>}
          <div><dt>Delivery</dt><dd>{order.shippingCost ? rupees(order.shippingCost / 100) : "Free"}</dd></div>
          <div className="pt-1 text-lg font-bold text-walnut"><dt>Total <span className="text-base font-normal text-muted-foreground">· {paymentWords(order)}</span></dt><dd>{rupees(order.total / 100)}</dd></div>
        </dl>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-muted-foreground">Send to</h3>
        <address className="mt-1 leading-relaxed text-walnut not-italic [overflow-wrap:anywhere]">
          {customerOf(order)}
          {addressLines(order).map((line, index) => <span key={index} className="block">{line}</span>)}
        </address>
        {addressLines(order).length === 0 && <p className="mt-2 rounded-lg bg-muted px-3.5 py-3 text-walnut">The shop does not know the address. Ask the buyer before you send anything{order.razorpayPaymentId ? `, or look at Razorpay for payment ${order.razorpayPaymentId}` : ""}.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {phone && <a href={`tel:${phone}`} className={buttonVariants({ variant: "quiet", size: "touch" })}><Phone /> {order.guestPhone}</a>}
          {order.guestEmail && <a href={mailLink(order)} className={cn(buttonVariants({ variant: "quiet", size: "touch" }), "max-w-full")}><Mail /> <span className="truncate">{order.guestEmail}</span></a>}
        </div>
      </section>

      {(stage === "processing" || stage === "shipped") && (
        <ParcelForm
          // Sending the order turns the empty form into the saved number.
          key={stage}
          order={order} usualCourier={usualCourier} busy={busy}
          onSend={stage === "processing" ? (parcel) => change({ status: "shipped", ...(parcel && { parcel }) }, "is on its way") : undefined}
          onSave={(parcel) => change({ parcel }, parcel.trackingNumber ? "has a new tracking number" : "has no tracking number now")}
        />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {/* The form above has the button that sends the order. */}
        {next && stage !== "processing" && <Button variant="cta" size="xl" className="h-13 sm:col-span-2" disabled={busy} onClick={() => change({ status: next.status }, next.done)}>{next.label}</Button>}
        <Button variant="quiet" size="xl" onClick={() => onPrint(order)}><Printer /> Print the slip</Button>
        <SelectField
          aria-label="Change the state by hand" title="Change the state" options={statuses} disabled={busy}
          value={order.orderStatus ?? "pending"}
          onValueChange={(status) => { if (status !== order.orderStatus) change({ status }, `is now “${statuses.find(({ value }) => value === status)?.label}”`); }}
        />
        <Button variant="link" size="touch" className="justify-self-start px-0 text-destructive" onClick={() => onDelete(order)}><Trash2 /> Delete this order</Button>
      </div>
    </>
  );
}
