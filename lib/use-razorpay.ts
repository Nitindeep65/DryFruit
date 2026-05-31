"use client";

import { useCallback } from "react";

const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

function loadScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${SCRIPT_URL}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface PaymentPayload {
  /** Total in paise (₹1 = 100) */
  amount: number;
  receipt?: string;
  customerName?:  string;
  customerEmail?: string;
  customerPhone?: string;
  description?:   string;
  internalOrderId?: number;
}

export interface PaymentResult {
  success:    boolean;
  payment_id?: string;
  order_id?:   string;
  error?:      string;
}

export function useRazorpay() {
  const pay = useCallback(async (payload: PaymentPayload): Promise<PaymentResult> => {
    // 1. Load Razorpay checkout.js
    const loaded = await loadScript();
    if (!loaded) {
      return { success: false, error: "Failed to load Razorpay SDK. Check your internet connection." };
    }

    // 2. Create order on our backend
    let orderId: string;
    let orderAmount: number;
    let orderCurrency: string;

    try {
      const res = await fetch("/api/razorpay/create-order", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount:  payload.amount,
          receipt: payload.receipt || `rcpt_${Date.now()}`,
          internalOrderId: payload.internalOrderId,
          clientKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Could not create payment order." };
      }
      orderId       = data.order_id;
      orderAmount   = data.amount as number;
      orderCurrency = data.currency as string;
    } catch {
      return { success: false, error: "Network error while creating order." };
    }

    // 3. Open Razorpay modal — wrap in a Promise so we can await it
    return new Promise<PaymentResult>((resolve) => {
      const options: RazorpayOptions = {
        key:         process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount:      orderAmount,
        currency:    orderCurrency,
        name:        "ValleyNuts",
        description: payload.description || "Kashmiri Dry Fruits Order",
        image:       "/logo.png",
        order_id:    orderId,
        prefill: {
          name:    payload.customerName,
          email:   payload.customerEmail,
          contact: payload.customerPhone,
        },
        theme: { color: "#b45309" }, // terracotta
        modal: {
          confirm_close: true,
          ondismiss: () => resolve({ success: false, error: "Payment cancelled by user." }),
        },
        handler: async (response) => {
          // 4. Verify signature on our backend
          try {
            const vRes = await fetch("/api/razorpay/verify-payment", {
              method:  "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id:   response.razorpay_order_id,
                razorpay_signature:  response.razorpay_signature,
              }),
            });
            const vData = await vRes.json();
            if (vRes.ok && vData.success) {
              resolve({
                success:    true,
                payment_id: response.razorpay_payment_id,
                order_id:   response.razorpay_order_id,
              });
            } else {
              resolve({ success: false, error: vData.error || "Payment verification failed." });
            }
          } catch {
            resolve({ success: false, error: "Network error during payment verification." });
          }
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", (response) => {
        resolve({
          success: false,
          error: `${response.error.description} (${response.error.reason})`,
        });
      });

      rzp.open();
    });
  }, []);

  return { pay };
}
