// The one place for price rules. The cart, checkout and server all use it, so
// the amount a customer sees is the amount the server charges. All amounts here
// are in rupees.

export const FREE_SHIPPING_MIN = 499;
export const SHIPPING_FEE = 49;
export const GIFT_WRAP_FEE = 29;
export const COD_FEE = 49;
export const MAX_QUANTITY = 100;

export type Coupon = {
  code: string;
  type: "percent" | "flat";
  value: number;
  label: string;
  minSubtotal?: number;
};

const COUPONS: Record<string, Omit<Coupon, "code">> = {
  VALLEY10: { type: "percent", value: 10, label: "10% off on ₹999+", minSubtotal: 999 },
  FIRST10: { type: "percent", value: 10, label: "10% off your first order" },
  SAVE50: { type: "flat", value: 50, label: "₹50 flat discount" },
  HEALTH20: { type: "percent", value: 20, label: "20% off health packs" },
};

export function findCoupon(
  input: string,
  subtotal: number
): { coupon: Coupon; error?: undefined } | { coupon: null; error: string } {
  const code = input.trim().toUpperCase();
  if (!Object.hasOwn(COUPONS, code)) return { coupon: null, error: "Invalid coupon code" };
  const coupon = { code, ...COUPONS[code] };
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return { coupon: null, error: `${code} requires a minimum purchase of ₹${coupon.minSubtotal}` };
  }
  return { coupon };
}

export function unitPrice(price: number, subscriptionInterval?: "monthly" | null) {
  return subscriptionInterval ? Math.round(price * 0.9) : price;
}

export function orderTotals(input: {
  subtotal: number;
  couponCode?: string | null;
  giftWrap?: boolean;
  cashOnDelivery?: boolean;
}) {
  const { subtotal } = input;
  // Checked again here because the cart may have changed since it was applied.
  const coupon = input.couponCode ? findCoupon(input.couponCode, subtotal).coupon : null;
  const discount = !coupon
    ? 0
    : Math.min(subtotal, coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value);
  const shippingFee = subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  const giftFee = input.giftWrap ? GIFT_WRAP_FEE : 0;
  const codFee = input.cashOnDelivery ? COD_FEE : 0;
  return {
    coupon,
    discount,
    shippingFee,
    giftFee,
    codFee,
    total: subtotal + shippingFee + giftFee + codFee - discount,
  };
}
