import { createHmac, timingSafeEqual } from "crypto";
import Razorpay from "razorpay";
import type { Payments } from "razorpay/dist/types/payments";
import { alertOwner } from "@/lib/alerts";
import * as orderPersistence from "@/lib/persistence/orders";
import { recordPayment } from "@/lib/persistence/payments";
import { safeError } from "@/lib/safe-error";

// Everything the server asks Razorpay about a payment. The browser is never the
// only source for "paid": its answer can get lost, or be made up.

/** Hosting dashboards sometimes store secrets with accidental wrapping quotes. */
export function normalizeEnv(value?: string) {
  return value ? value.trim().replace(/^['"]|['"]$/g, "") : "";
}

/** Null when the keys are not set. */
export function razorpayKeys() {
  const keyId = normalizeEnv(process.env.RAZORPAY_KEY_ID);
  const keySecret = normalizeEnv(process.env.RAZORPAY_KEY_SECRET);
  return keyId && keySecret ? { keyId, keySecret } : null;
}

export function razorpayClient({ keyId, keySecret }: { keyId: string; keySecret: string }) {
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

/** Only Razorpay and we know the secret, so nobody else can make a signature that fits the text. */
export function isSignedWith(secret: string, text: string, signature: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(text).digest("hex"));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

type Payment = Payments.RazorpayPayment;

const TIMEOUT_MS = 15_000;

/** Razorpay's library waits for ever, and customers do not. */
export function inTime<T>(answer: Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Razorpay did not answer in time")), TIMEOUT_MS);
  });
  return Promise.race([answer, late]).finally(() => clearTimeout(timer));
}

interface PayableOrder {
  id: number;
  total: number; // paise
  paymentStatus: string | null;
  orderStatus: string | null;
  paymentMethod: string | null;
  createdAt: string | Date | null;
  razorpayOrderId?: string | null;
}

/** As long as a shopper's browser remembers an unpaid order, see KEEP_MS in checkout/use-place-order.ts. */
const PRICE_HOLDS_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * True for an online order whose price no longer holds at `time`. Without this, somebody could order while a code
 * runs and pay the low price weeks later. Written so that a missing date never counts as old.
 */
export const isPriceOver = ({ paymentMethod, createdAt }: PayableOrder, time = Date.now()) =>
  paymentMethod !== "cod" && createdAt !== null && time - new Date(createdAt).getTime() > PRICE_HOLDS_MS;

/** The right order, amount and currency, and nothing paid back. */
export function paymentMatchesOrder(order: PayableOrder, payment: Payment) {
  return (
    payment.order_id === order.razorpayOrderId &&
    Number(payment.amount) === order.total &&
    payment.currency === "INR" &&
    !payment.amount_refunded
  );
}

/**
 * - paid: the money has arrived and the order is marked as paid
 * - processing: a payment has started, and the money can still arrive
 * - unpaid: nothing has arrived, and the order can still be paid
 * - closed: nothing has arrived, and the order can no longer be paid
 * - problem: money has arrived, but the order was cancelled or the amount is wrong.
 *   Somebody has to look at it.
 */
export type OrderPayment = "paid" | "processing" | "unpaid" | "closed" | "problem";

/** Takes the money of a payment that matches the order, and marks the order as paid. */
export async function completePayment(razorpay: Razorpay, order: PayableOrder, found: Payment): Promise<OrderPayment> {
  let payment = found;
  // Reserved money for a cancelled order is not taken, and money that has already come shows as "check refund".
  if (isPriceOver(order, payment.created_at * 1000)) await orderPersistence.cancelUnpaidOrder(order.id);
  // "authorized" means the bank has only reserved the money. It is returned to
  // the customer unless the payment is captured.
  if (payment.status === "authorized") {
    // Read again: the order can have been cancelled or deleted while the customer was paying.
    const current = await orderPersistence.getOrderById(order.id);
    if (!current || current.orderStatus === "cancelled") return "closed";
    try {
      payment = await razorpay.payments.capture(payment.id, order.total, "INR");
    } catch {
      // Razorpay may have captured it automatically in the meantime.
      payment = await razorpay.payments.fetch(payment.id);
    }
  }
  if (payment.status === "authorized" || payment.status === "created") return "processing";
  if (payment.status !== "captured") return "unpaid";

  const razorpayOrderId = payment.order_id;
  const marked = await orderPersistence.markOrderPaid(order.id, { razorpayOrderId, razorpayPaymentId: payment.id });
  if (!marked) throw new Error(`Could not mark order ${order.id} as paid`);
  const isCancelled = (await orderPersistence.getOrderById(order.id))?.orderStatus === "cancelled";
  // The browser, the webhook and the sync may all bring the same payment. Only one of them is the first.
  if (marked === "first" && !isCancelled) alertOwner();

  // The order is already marked paid, so a failure to write this extra record
  // must not tell the customer that their payment failed.
  try {
    await recordPayment({
      razorpayOrderId,
      razorpayPaymentId: payment.id,
      amount: Number(payment.amount),
      currency: payment.currency,
      status: payment.status,
      method: payment.method,
      email: payment.email || null,
      name: payment.contact != null ? String(payment.contact) : null,
      description: payment.description || null,
    });
  } catch (error) {
    console.error("[Razorpay] could not write payment record:", safeError(error));
  }

  if (!isCancelled) return "paid";
  console.error(`[Razorpay] Payment ${payment.id} arrived for cancelled order ${order.id}`);
  return "problem";
}

/** Writes down that the whole payment went back. False when Razorpay does not say so. */
export async function noteRefund(razorpay: Razorpay, order: { id: number; paymentStatus: string | null; razorpayPaymentId?: string | null }) {
  if (order.paymentStatus !== "completed" || !order.razorpayPaymentId) return false;
  if ((await razorpay.payments.fetch(order.razorpayPaymentId)).status !== "refunded") return false;
  await orderPersistence.markOrderRefunded(order.id);
  return true;
}

/** Razorpay marks a payment as failed when the bank has not answered after 10 minutes. */
const BANK_ANSWER_MS = 10 * 60 * 1000;

const PAUSE_MS = 1_000;
const asked = new Map<number, { at: number; answer: Promise<OrderPayment> }>();

/**
 * findOrderPayment for public routes: at most one question a second per order, however
 * often a browser asks. `fresh` waits for its turn instead of using the last answer.
 */
export async function askOrderPayment(razorpay: Razorpay, order: PayableOrder, { fresh = false } = {}): Promise<OrderPayment> {
  const oldest = Date.now() - (fresh ? 0 : PAUSE_MS);
  for (;;) {
    const last = asked.get(order.id);
    if (last && last.at > oldest) return last.answer;
    const wait = last ? last.at + PAUSE_MS - Date.now() : 0;
    if (wait <= 0) break;
    await new Promise((resolve) => setTimeout(resolve, wait));
  }

  const now = Date.now();
  for (const [id, { at }] of asked) if (now - at > PAUSE_MS) asked.delete(id);
  const answer = inTime(findOrderPayment(razorpay, order));
  asked.set(order.id, { at: now, answer });
  return answer;
}

/** Asks Razorpay whether an order has been paid, whatever the browser says. */
export async function findOrderPayment(razorpay: Razorpay, order: PayableOrder): Promise<OrderPayment> {
  const cancelled = order.orderStatus === "cancelled";
  if (order.paymentStatus === "completed") return cancelled ? "problem" : "paid";
  if (order.paymentStatus !== "pending") return "closed"; // for example refunded

  let attempts: Payment[] = [];
  if (order.razorpayOrderId) {
    try {
      attempts = (await razorpay.orders.fetchPayments(order.razorpayOrderId)).items;
    } catch (error) {
      // Razorpay does not know this order, for example after a change from test to
      // live keys, so nobody can pay it.
      if ((error as { statusCode?: number }).statusCode === 400) return "closed";
      throw error;
    }
  }

  const matching = attempts.filter((payment) => paymentMatchesOrder(order, payment));
  const arrived = matching.find((p) => p.status === "captured") ?? matching.find((p) => p.status === "authorized");
  if (arrived) {
    const result = await completePayment(razorpay, order, arrived);
    if (result !== "unpaid") return result;
  }

  const unexpected = attempts.find((p) => p.status === "captured" && !matching.includes(p));
  if (unexpected) {
    console.error(`[Razorpay] Payment ${unexpected.id} does not match order ${order.id}`);
    return "problem";
  }
  if (cancelled) return "closed";
  const waiting = matching.some((p) => p.status === "created" && Date.now() - p.created_at * 1000 < BANK_ANSWER_MS);
  return waiting ? "processing" : "unpaid";
}
