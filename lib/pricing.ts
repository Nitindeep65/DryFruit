// The one place for price rules. The cart, checkout and server all use it, so
// the amount a customer sees is the amount the server charges. All amounts here
// are in rupees. The fees and codes come from the owner's settings: lib/shop-rules.ts, lib/coupons.ts.
import type { AppliedCoupon } from "./coupons";
import type { ShopRules } from "./shop-rules";

export const MAX_QUANTITY = 100;

export function unitPrice(price: number, subscriptionInterval?: "monthly" | null) {
  return subscriptionInterval ? Math.round(price * 0.9) : price;
}

export function orderTotals<Applied extends Pick<AppliedCoupon, "type" | "value" | "minSubtotal">>(
  input: { subtotal: number; coupon?: Applied | null; giftWrap?: boolean; cashOnDelivery?: boolean },
  rules: ShopRules
) {
  const { subtotal } = input;
  // Checked again here because the cart may have changed since it was applied.
  const coupon = input.coupon && subtotal >= input.coupon.minSubtotal ? input.coupon : null;
  const discount = !coupon
    ? 0
    : Math.min(subtotal, coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value);
  const shippingFee = subtotal >= rules.freeDeliveryFrom ? 0 : rules.deliveryFee;
  const giftFee = input.giftWrap ? rules.giftWrapFee : 0;
  const codFee = input.cashOnDelivery ? rules.codFee : 0;
  return {
    coupon,
    discount,
    shippingFee,
    giftFee,
    codFee,
    total: subtotal + shippingFee + giftFee + codFee - discount,
  };
}
