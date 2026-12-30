import Link from "next/link";
import { Loader2, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { rupees } from "@/lib/format";
import type { UnsettledPayment } from "./use-place-order";

/** Takes the place of the Pay button while a payment may still arrive. */
export function PaymentNotice({ payment, busy }: { payment: UnsettledPayment; busy: boolean }) {
  const { reason } = payment;
  const number = <span className="whitespace-nowrap font-semibold">{payment.orderNumber}</span>;
  return (
    <div role="status" className="space-y-3 rounded-xl border border-walnut/25 bg-sand p-4 text-base leading-relaxed text-walnut sm:p-5">
      <p className="text-lg font-semibold leading-snug">{reason === "problem" ? "Please contact us before you pay again" : "Please do not pay again yet"}</p>
      <p>
        {reason === "problem" && <>Money has arrived for order {number}, but we could not complete the order. Please contact us and mention this number.</>}
        {reason === "unknown" && <>We could not confirm the payment for order {number}. Money may have been taken. We keep checking, and this page changes by itself.</>}
        {reason === "processing" && <>Your bank has not confirmed the payment for order {number} yet. This can take up to 10 minutes. We keep checking, and this page changes by itself. Changes that you make now are not part of that order.</>}
      </p>
      {payment.paymentId && <p className="text-sm">Payment ID for support: <span className="font-semibold [overflow-wrap:anywhere]">{payment.paymentId}</span></p>}
      <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
        {reason === "problem" ? (
          <>
            <Link href="/support" className={buttonVariants({ variant: "cta", size: "xl" })}>Contact us</Link>
            <Button variant="quiet" size="xl" onClick={payment.startNew}>Start a new order</Button>
          </>
        ) : (
          <Button variant="cta" size="xl" onClick={payment.check} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <RotateCcw />}
            {busy ? "Checking…" : "Check my payment"}
          </Button>
        )}
        {/* Safe: the same order can be paid only once. Hidden without a connection, where it could not work. */}
        {reason === "processing" && (
          <Button variant="quiet" size="xl" onClick={payment.payAgain} disabled={busy} className="h-auto min-h-12 whitespace-normal px-4 py-2">
            I did not pay. Pay {rupees(payment.total)} now
          </Button>
        )}
      </div>
    </div>
  );
}
