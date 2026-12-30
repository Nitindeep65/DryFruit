"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rupees } from "@/lib/format";
import { DELIVERY } from "@/lib/shop-facts";
import type { PaymentForm, ShippingForm } from "./types";

/** Where the order goes and how it is paid. The products and prices follow in the order summary. */
export function ReviewDetails({ shipping, payment, onEditShipping, onEditPayment }: {
  shipping: ShippingForm; payment: PaymentForm;
  onEditShipping: () => void; onEditPayment: () => void;
}) {
  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card">
      <Detail title="Delivery address" onEdit={onEditShipping}>
        <p className="font-semibold text-walnut">{shipping.firstName} {shipping.lastName}</p>
        <p>{shipping.address}{shipping.landmark ? `, ${shipping.landmark}` : ""}</p>
        <p>{shipping.city}, {shipping.state} {shipping.pincode}</p>
        <p className="mt-1">{shipping.phone}</p>
        <p>{shipping.email}</p>
        <p className="mt-2">Arrives in {DELIVERY.time}.</p>
      </Detail>
      <Detail title="Payment" onEdit={onEditPayment}>
        {payment.method === "cod" ? (
          <><p className="font-semibold text-walnut">Cash on Delivery (COD)</p><p>Pay in cash when the parcel arrives.</p></>
        ) : (
          <><p className="font-semibold text-walnut">Pay online</p><p>UPI, cards or net banking, through Razorpay.</p></>
        )}
      </Detail>
    </div>
  );
}

function Detail({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <section className="relative p-4 sm:p-5">
      <h2 className="pr-16 font-heading text-xl text-walnut">{title}</h2>
      <button type="button" onClick={onEdit} className="absolute right-2 top-2 h-11 rounded-lg px-3 text-sm font-semibold text-terracotta underline underline-offset-4 sm:right-3 sm:top-3">
        Edit<span className="sr-only"> {title.toLowerCase()}</span>
      </button>
      <div className="mt-1.5 text-base leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{children}</div>
    </section>
  );
}

/** The last button of the shop. */
export function PlaceOrder({ payment, total, onBack, onPlace, isProcessing, paymentError, paymentNotice }: {
  payment: PaymentForm; total: number;
  onBack: () => void; onPlace: () => void;
  isProcessing: boolean; paymentError: string;
  /** Shown in place of the button while an earlier payment may still arrive. */
  paymentNotice: ReactNode;
}) {
  return (
    <div>
      {paymentNotice}
      {paymentError && !paymentNotice && (
        <p role="alert" className="mb-4 rounded-lg border border-destructive/40 bg-card p-4 text-base leading-snug text-destructive">{paymentError}</p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        {!paymentNotice && (
          <Button variant="cta" size="xl" onClick={onPlace} disabled={isProcessing} className="h-13 w-full sm:flex-1">
            {isProcessing ? (
              <><Loader2 className="animate-spin" /> Processing…</>
            ) : payment.method === "cod" ? (
              `Place COD order · ${rupees(total)}`
            ) : (
              `Pay ${rupees(total)}`
            )}
          </Button>
        )}
        <Button variant="quiet" size="xl" onClick={onBack} className={paymentNotice ? "mt-4 w-full sm:w-auto" : "h-13 w-full sm:w-auto"}><ArrowLeft /> Back</Button>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        By placing the order you agree to our{" "}
        <Link href="/terms" className="text-walnut underline underline-offset-4 hover:text-terracotta">terms</Link> and{" "}
        <Link href="/terms#privacy" className="text-walnut underline underline-offset-4 hover:text-terracotta">privacy policy</Link>.
      </p>
    </div>
  );
}
