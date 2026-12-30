"use client";

import type { OrderPayment } from "@/lib/razorpay";

const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
const ANSWER_MS = 20_000;

function loadScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.onload  = () => resolve(true);
    // Removed, so the next try loads it again.
    script.onerror = () => { script.remove(); resolve(false); };
    document.body.appendChild(script);
  });
}

/** Fails when there is no answer within 20 seconds. */
export async function post(url: string, body: object, options?: RequestInit) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(ANSWER_MS),
    ...options,
  });
  return { status: response.status, data: await response.json() };
}

/** Both come from /api/orders/create. */
export interface OrderRef {
  orderId: number;
  orderNumber: string;
}

/** "unknown" means that the server could not be reached, so money may have been taken. */
export type PaymentStatus = OrderPayment | "unknown";

/** Asks our server, which asks Razorpay, whether an order has been paid. */
export async function checkPayment({ orderId, orderNumber }: OrderRef, tries = 3): Promise<PaymentStatus> {
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const { status, data } = await post("/api/razorpay/check-payment", { internalOrderId: orderId, orderNumber });
      if (data.success) return data.status;
      if (status === 404) return "closed"; // the shop has deleted the order
    } catch {
      // Offline or too slow: try again.
    }
    if (attempt < tries) await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  return "unknown";
}

export interface Contact {
  name?: string;
  email?: string;
  phone?: string;
}

export interface PaymentResult {
  status: PaymentStatus;
  /** What went wrong, for the customer. */
  error?: string;
  /** Razorpay's number, once there is one. Support can find the payment with it. */
  paymentId?: string;
}

/**
 * Opens the Razorpay window for an order and waits until it is closed. An order
 * keeps one Razorpay order, which can be paid only once, so opening the window
 * again for the same order cannot charge the customer twice.
 */
export async function payOrder(order: OrderRef, contact: Contact, description: string): Promise<PaymentResult> {
  if (!(await loadScript())) {
    return { status: "unpaid", error: "Failed to load Razorpay SDK. Check your internet connection." };
  }

  let start: { order_id: string; amount: number; currency: string };
  try {
    const { status, data } = await post("/api/razorpay/create-order", {
      internalOrderId: order.orderId,
      orderNumber: order.orderNumber,
      clientKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
    if (!data.success) {
      // 409: the order cannot be paid any more, perhaps because it has just been paid.
      return { status: status === 409 ? await checkPayment(order) : "unpaid", error: data.error || "Could not create payment order." };
    }
    start = data;
  } catch {
    return { status: "unpaid", error: "Network error while creating order." };
  }

  const { response, error } = await openWindow({ ...start, contact, description });
  if (response) {
    try {
      // keepalive: still sent when the customer closes the page straight after paying.
      const { data } = await post("/api/razorpay/verify-payment", response, { keepalive: true });
      if (data.success) return { status: "paid" };
    } catch {
      // The check below finds out.
    }
  }
  // Also after "cancelled": a UPI payment can go through after the window is closed.
  const status = await checkPayment(order);
  return {
    // Razorpay told the browser that it was paid, so "unpaid" cannot be the last word.
    status: response && status === "unpaid" ? "processing" : status,
    error,
    paymentId: response?.razorpay_payment_id,
  };
}

type Success = Parameters<RazorpayOptions["handler"]>[0];

function openWindow({ order_id, amount, currency, contact, description }: {
  order_id: string; amount: number; currency: string; contact: Contact; description: string;
}): Promise<{ response?: Success; error?: string }> {
  return new Promise((resolve) => {
    let failure: string | undefined;
    const razorpay = new window.Razorpay({
      key:         process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      amount,
      currency,
      name:        "ValleyNuts",
      description,
      image:       "/logo.png",
      order_id,
      prefill: { name: contact.name, email: contact.email, contact: contact.phone },
      theme: { color: "#a04e2c" }, // terracotta
      modal: {
        confirm_close: true,
        ondismiss: () => resolve({ error: failure ?? "You closed the payment window before paying." }),
      },
      handler: (response) => resolve({ response }),
    });
    // The window stays open and the customer can try again in it, so this is not the end.
    razorpay.on("payment.failed", ({ error }) => {
      failure = `${error.description} (${error.reason})`;
    });
    razorpay.open();
  });
}
