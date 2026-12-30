import { rupees } from "./format";

/**
 * What the owner changes at /admin/settings: fees, delivery, contact and discount codes. The shop's pages,
 * the cart, the checkout and the server all use the saved values, never the ones written here.
 * `DEFAULT_RULES` and `DEFAULT_COUPONS` count only until something is saved. Amounts are in rupees.
 *
 * Pages on the server read them with `rulesForKeptPage()`, parts in the browser with `useShopRules()`.
 */
export type ShopRules = {
  deliveryFee: number;
  /** An order of this much or more is delivered free. 0: every order. */
  freeDeliveryFrom: number;
  /** Business days from ordering to arriving. */
  daysFrom: number;
  daysUntil: number;
  cashOnDelivery: boolean;
  codFee: number;
  giftWrapFee: number;
  email: string;
  /** Shown with a call link. Null: the shop shows none. */
  phone: string | null;
  whatsapp: string | null;
};

export const DEFAULT_RULES: ShopRules = {
  deliveryFee: 49, freeDeliveryFrom: 499, daysFrom: 3, daysUntil: 7,
  cashOnDelivery: true, codFee: 49, giftWrapFee: 29,
  email: "valleynuts@valleynuts.shop", phone: null, whatsapp: null,
};

/** "9876543210" and "+91 98765-43210" are the same number. So are "0194 2501234" and "+91 1942501234". Null when it is none. */
export function phoneNumber(text: string): string | null {
  const digits = text.replace(/\D/g, "");
  const indian = /^(?:91|0)?([1-9]\d{9})$/.exec(digits)?.[1];
  // Mobile numbers are written in two halves. For a landline that depends on how long the area code is.
  if (indian) return /^[6-9]/.test(indian) ? `+91 ${indian.slice(0, 5)} ${indian.slice(5)}` : `+91 ${indian}`;
  return text.trim().startsWith("+") && !digits.startsWith("91") && digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null;
}

const isWhole = (value: unknown, least: number, most: number) => typeof value === "number" && Number.isInteger(value) && value >= least && value <= most;
const amount = (most: number) => (value: unknown) => (isWhole(value, 0, most) ? null : `Write whole rupees from 0 to ${most.toLocaleString("en-IN")}.`);
const days = (value: unknown) => (isWhole(value, 1, 60) ? null : "Write a number of days from 1 to 60.");
const yesOrNo = (value: unknown) => (typeof value === "boolean" ? null : "Choose yes or no.");
const phone = (value: unknown) => (value === null || (typeof value === "string" && phoneNumber(value) === value) ? null : "Write a phone number with 10 digits, with the area code if it is a landline, or leave it empty.");

/** Says what is wrong with a value, or null. */
const CHECKS: { [Name in keyof ShopRules]: (value: unknown) => string | null } = {
  deliveryFee: amount(1000), freeDeliveryFrom: amount(100_000), codFee: amount(1000), giftWrapFee: amount(1000),
  daysFrom: days, daysUntil: days, cashOnDelivery: yesOrNo, phone, whatsapp: phone,
  email: (value) => (typeof value === "string" && value.length <= 200 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(value) ? null : "Write an email address, like name@email.com."),
};
const names = Object.keys(CHECKS) as (keyof ShopRules)[];

export function findRuleErrors(rules: ShopRules): Partial<Record<keyof ShopRules, string>> {
  const errors: Partial<Record<keyof ShopRules, string>> = {};
  for (const name of names) {
    const error = CHECKS[name](rules[name]);
    if (error) errors[name] = error;
  }
  if (!errors.daysFrom && !errors.daysUntil && rules.daysUntil < rules.daysFrom) errors.daysUntil = "The last day cannot be before the first.";
  return errors;
}

/** Fills what is missing or broken with the default, so that one bad value cannot stop the shop. */
export function rulesFrom(saved: unknown): ShopRules {
  const from = Object(saved) as Record<string, unknown>;
  const rules = Object.fromEntries(names.map((name) => [name, CHECKS[name](from[name]) === null ? from[name] : DEFAULT_RULES[name]])) as ShopRules;
  return rules.daysUntil < rules.daysFrom ? { ...rules, daysFrom: DEFAULT_RULES.daysFrom, daysUntil: DEFAULT_RULES.daysUntil } : rules;
}

export const isAlwaysFree = ({ deliveryFee, freeDeliveryFrom }: ShopRules) => deliveryFee === 0 || freeDeliveryFrom === 0;

/** How much more has to be in the cart for free delivery. 0 or less: it is free. */
export const missingForFree = (rules: ShopRules, subtotal: number) => (isAlwaysFree(rules) ? 0 : rules.freeDeliveryFrom - subtotal);

/** The same promises in the same words on every page. */
export function deliveryTexts(rules: ShopRules) {
  const { deliveryFee, freeDeliveryFrom, daysFrom, daysUntil, cashOnDelivery, codFee } = rules;
  const free = isAlwaysFree(rules) ? "Free delivery on every order" : `Free delivery on orders of ${rupees(freeDeliveryFrom)} or more`;
  /** Null while every order is free. */
  const fee = isAlwaysFree(rules) ? null : `${rupees(deliveryFee)} below ${rupees(freeDeliveryFrom)}`;
  return {
    free,
    fee,
    cost: fee ? `${free}, ${fee}` : free,
    time: daysFrom === daysUntil ? `${daysFrom} business ${daysFrom === 1 ? "day" : "days"}` : `${daysFrom}–${daysUntil} business days`,
    /** Null while the owner does not take cash. */
    cod: !cashOnDelivery ? null : codFee ? `Cash on delivery for ${rupees(codFee)} extra` : "Cash on delivery at no extra cost",
    /** A fixed rule of the terms page, section 7. */
    returns: "7-day returns",
  };
}

export const callLink = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const whatsappLink = (number: string, text = "") => `https://wa.me/${number.replace(/\D/g, "")}${text && `?text=${encodeURIComponent(text)}`}`;
export const enquiryLink = ({ email }: Pick<ShopRules, "email">, subject: string, body: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
