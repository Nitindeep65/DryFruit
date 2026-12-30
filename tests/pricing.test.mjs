// The price rules. The cart, checkout and server all use them, so a mistake here charges the wrong amount.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({ resolve: (name, context, next) => next(/^\.\.?\/[^.]+$/.test(name) ? `${name}.ts` : name, context) });
const { orderTotals, unitPrice } = await import("../lib/pricing.ts");
const { applied, couponsFrom, DEFAULT_COUPONS, findCoupon, findCouponErrors } = await import("../lib/coupons.ts");
const { DEFAULT_RULES, deliveryTexts, findRuleErrors, missingForFree, phoneNumber, rulesFrom } = await import("../lib/shop-rules.ts");

const TODAY = "2026-12-30";
const totals = (input, rules = {}) => orderTotals(input, { ...DEFAULT_RULES, ...rules });
const find = (code, subtotal, coupons = DEFAULT_COUPONS) => findCoupon(code, subtotal, coupons, TODAY);
const coupon = (code) => applied(DEFAULT_COUPONS.find((each) => each.code === code));

test("shipping is free from ₹499", () => {
  assert.equal(totals({ subtotal: 498 }).total, 498 + 49);
  assert.equal(totals({ subtotal: 499 }).total, 499);
});

test("gift wrap and cash on delivery add their fees", () => {
  assert.equal(totals({ subtotal: 1000, giftWrap: true, cashOnDelivery: true }).total, 1000 + 29 + 49);
});

test("the owner's fees are the ones that count", () => {
  const rules = { deliveryFee: 60, freeDeliveryFrom: 800, codFee: 0, giftWrapFee: 35 };
  assert.equal(totals({ subtotal: 799, giftWrap: true, cashOnDelivery: true }, rules).total, 799 + 60 + 35);
  assert.equal(totals({ subtotal: 1 }, { freeDeliveryFrom: 0 }).total, 1, "0 means that every order is free");
  assert.equal(missingForFree({ ...DEFAULT_RULES, ...rules }, 700), 100);
});

test("every page promises what is charged", () => {
  const texts = (rules) => deliveryTexts({ ...DEFAULT_RULES, ...rules });
  assert.equal(texts({}).cost, "Free delivery on orders of ₹499 or more, ₹49 below ₹499");
  assert.equal(texts({ deliveryFee: 0 }).cost, "Free delivery on every order");
  assert.equal(texts({ daysFrom: 1, daysUntil: 1 }).time, "1 business day");
  assert.equal(texts({ cashOnDelivery: false }).cod, null);
});

test("a wrong setting is refused, and a broken saved one cannot stop the shop", () => {
  assert.deepEqual(findRuleErrors(DEFAULT_RULES), {});
  const wrong = { ...DEFAULT_RULES, deliveryFee: -1, codFee: 1.5, daysFrom: 9, daysUntil: 2, email: "x", phone: "123" };
  assert.deepEqual(Object.keys(findRuleErrors(wrong)).sort(), ["codFee", "daysUntil", "deliveryFee", "email", "phone"]);
  assert.deepEqual(rulesFrom({ deliveryFee: "free", codFee: 20, admin: true }), { ...DEFAULT_RULES, codFee: 20 });
  assert.deepEqual(rulesFrom(null), DEFAULT_RULES);
  assert.equal(phoneNumber("098765-43210"), "+91 98765 43210");
  assert.equal(phoneNumber("0194 2501234"), "+91 1942501234", "a landline");
  for (const text of ["12345", "98765 4321", "00000 00000"]) assert.equal(phoneNumber(text), null, text);
});

test("a percentage coupon is rounded to whole rupees", () => {
  const { discount, total } = totals({ subtotal: 1099, coupon: coupon("VALLEY10") });
  assert.equal(discount, 110);
  assert.equal(total, 989);
});

test("a flat coupon never takes off more than the goods cost", () => {
  assert.equal(totals({ subtotal: 30, coupon: coupon("SAVE50") }).total, 49);
});

test("a coupon below its minimum is refused, also when it was applied earlier", () => {
  assert.match(find("VALLEY10", 998).error ?? "", /minimum purchase of ₹999/);
  assert.equal(totals({ subtotal: 998, coupon: coupon("VALLEY10") }).discount, 0);
});

test("coupon codes ignore spaces and letter case, and unknown ones are refused", () => {
  assert.equal(find("  first10 ", 100).coupon?.code, "FIRST10");
  for (const code of ["FREE100", "", "__proto__", "constructor"]) assert.equal(find(code, 5000).coupon, null, code);
});

test("a coupon counts until the end of its last day, and only while it is on", () => {
  const until = (lastDay, isOn = true) => [{ code: "NEW5", type: "percent", value: 5, minSubtotal: 0, lastDay, isOn }];
  assert.ok(find("new5", 100, until(TODAY)).coupon);
  assert.match(find("new5", 100, until("2026-12-29")).error, /has ended/);
  assert.equal(find("new5", 100, until(null, false)).error, "Invalid coupon code");
});

test("a coupon that would give too much away cannot be saved", () => {
  const errors = (change, others) => Object.keys(findCouponErrors({ ...DEFAULT_COUPONS[0], ...change }, others));
  assert.deepEqual(errors({}), []);
  assert.deepEqual(errors({ value: 100 }), ["value"]);
  assert.deepEqual(errors({ value: -5 }), ["value"]);
  assert.deepEqual(errors({ code: "TWO WORDS" }), ["code"]);
  assert.deepEqual(errors({}, ["VALLEY10"]), ["code"]);
  assert.deepEqual(couponsFrom([{ ...DEFAULT_COUPONS[1], value: 500 }, DEFAULT_COUPONS[2], DEFAULT_COUPONS[2]]), [DEFAULT_COUPONS[2]]);
  assert.deepEqual(couponsFrom([]), [], "an owner without codes has none");
  assert.deepEqual(couponsFrom(undefined), DEFAULT_COUPONS);
});

test("a monthly order costs 10% less", () => {
  assert.equal(unitPrice(1099, "monthly"), 989);
  assert.equal(unitPrice(1099, null), 1099);
});
