import type { AppliedCoupon } from "./coupons";

type Answer = { coupon: AppliedCoupon; error?: undefined } | { coupon: null; error: string; /** Nobody knows whether the code counts. */ isUnsure: boolean };

/** Asks the shop about a code. The browser has no list of them. */
export async function checkCoupon(code: string, subtotal: number): Promise<Answer> {
  try {
    const response = await fetch("/api/coupons/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
      signal: AbortSignal.timeout(10_000),
    });
    const { coupon, error } = await response.json();
    return coupon ? { coupon } : { coupon: null, error: error || "Invalid coupon code", isUnsure: !response.ok };
  } catch {
    return { coupon: null, error: "The code could not be checked. Please try again.", isUnsure: true };
  }
}
