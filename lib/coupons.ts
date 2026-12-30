import { rupees } from "./format";

/** A discount code. The owner makes them at /admin/settings. Amounts are in rupees. */
export type Coupon = {
  code: string;
  type: "percent" | "flat";
  value: number;
  /** The goods must cost at least this much. 0: any amount. */
  minSubtotal: number;
  /** The last day it can be used, in India: "2027-01-31". Null: no end. */
  lastDay: string | null;
  isOn: boolean;
};

/** What a shopper gets to know, and only about a code they have written themselves. */
export type AppliedCoupon = Pick<Coupon, "code" | "type" | "value" | "minSubtotal"> & { label: string };

const start = { minSubtotal: 0, lastDay: null, isOn: true };
/** They count until the owner saves a list. */
export const DEFAULT_COUPONS: Coupon[] = [
  { ...start, code: "VALLEY10", type: "percent", value: 10, minSubtotal: 999 },
  { ...start, code: "FIRST10", type: "percent", value: 10 },
  { ...start, code: "SAVE50", type: "flat", value: 50 },
  { ...start, code: "HEALTH20", type: "percent", value: 20 },
];

export const MOST_COUPONS = 100;
export const cleanCode = (text: string) => text.trim().toUpperCase();

/** "10% off orders from ₹999". Made from the values, so it is always true. */
export const couponLabel = ({ type, value, minSubtotal }: Pick<Coupon, "type" | "value" | "minSubtotal">) =>
  `${type === "percent" ? `${value}%` : rupees(value)} off${minSubtotal ? ` orders from ${rupees(minSubtotal)}` : ""}`;

const isWhole = (value: unknown, least: number, most: number) => typeof value === "number" && Number.isInteger(value) && value >= least && value <= most;
const isDay = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

/** What is wrong, by the name of the field. `others` are the codes that exist already. */
export function findCouponErrors(coupon: Coupon, others: string[] = []): Partial<Record<keyof Coupon, string>> {
  const { code, type, value, minSubtotal, lastDay, isOn } = coupon;
  return {
    ...(typeof code !== "string" || !/^[A-Z0-9]{3,20}$/.test(code) ? { code: "Use 3 to 20 letters and numbers, without spaces." } : others.includes(code) && { code: "This code exists already." }),
    ...(type !== "percent" && type !== "flat" && { type: "Choose percent or rupees." }),
    ...(type === "percent" ? !isWhole(value, 1, 90) && { value: "Write a whole number from 1 to 90." } : !isWhole(value, 1, 10_000) && { value: "Write whole rupees from 1 to 10,000." }),
    ...(!isWhole(minSubtotal, 0, 100_000) && { minSubtotal: "Write whole rupees, or 0 for any amount." }),
    ...(lastDay !== null && !isDay(lastDay) && { lastDay: "Choose a day." }),
    ...(typeof isOn !== "boolean" && { isOn: "Choose yes or no." }),
  };
}

/** Takes only what is a proper code, once each. */
export function couponsFrom(saved: unknown): Coupon[] {
  if (!Array.isArray(saved)) return DEFAULT_COUPONS;
  const coupons: Coupon[] = [];
  for (const each of saved.slice(0, MOST_COUPONS)) {
    const { code, type, value, minSubtotal, lastDay, isOn } = Object(each) as Coupon;
    const coupon = { code, type, value, minSubtotal, lastDay, isOn };
    if (typeof code === "string" && Object.keys(findCouponErrors(coupon, coupons.map((other) => other.code))).length === 0) coupons.push(coupon);
  }
  return coupons;
}

/** Looks up what a shopper wrote. `today` is the day in India. */
export function findCoupon(input: string, subtotal: number, coupons: Coupon[], today: string): { coupon: Coupon; error?: undefined } | { coupon: null; error: string } {
  const code = cleanCode(input);
  const coupon = coupons.find((each) => each.code === code && each.isOn);
  if (!coupon) return { coupon: null, error: "Invalid coupon code" };
  if (coupon.lastDay && coupon.lastDay < today) return { coupon: null, error: `${code} has ended` };
  if (subtotal < coupon.minSubtotal) return { coupon: null, error: `${code} requires a minimum purchase of ${rupees(coupon.minSubtotal)}` };
  return { coupon };
}

export const applied = ({ code, type, value, minSubtotal }: Coupon): AppliedCoupon => ({ code, type, value, minSubtotal, label: couponLabel({ type, value, minSubtotal }) });
