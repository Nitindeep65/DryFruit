// The price rules. The cart, checkout and server all use them, so a mistake here charges the wrong amount.
import assert from "node:assert/strict";
import { test } from "node:test";
import { findCoupon, orderTotals, unitPrice } from "../lib/pricing.ts";

test("shipping is free from ₹499", () => {
  assert.equal(orderTotals({ subtotal: 498 }).total, 498 + 49);
  assert.equal(orderTotals({ subtotal: 499 }).total, 499);
});

test("gift wrap and cash on delivery add their fees", () => {
  assert.equal(orderTotals({ subtotal: 1000, giftWrap: true, cashOnDelivery: true }).total, 1000 + 29 + 49);
});

test("a percentage coupon is rounded to whole rupees", () => {
  const { discount, total } = orderTotals({ subtotal: 1099, couponCode: "VALLEY10" });
  assert.equal(discount, 110);
  assert.equal(total, 989);
});

test("a flat coupon never takes off more than the goods cost", () => {
  assert.equal(orderTotals({ subtotal: 30, couponCode: "SAVE50" }).total, 49);
});

test("a coupon below its minimum is refused, also when it was applied earlier", () => {
  assert.match(findCoupon("VALLEY10", 998).error ?? "", /minimum purchase of ₹999/);
  assert.equal(orderTotals({ subtotal: 998, couponCode: "VALLEY10" }).discount, 0);
});

test("coupon codes ignore spaces and letter case, and unknown ones are refused", () => {
  assert.equal(findCoupon("  first10 ", 100).coupon?.code, "FIRST10");
  for (const code of ["FREE100", "", "__proto__", "constructor"]) {
    assert.equal(findCoupon(code, 5000).coupon, null, code);
  }
});

test("a monthly order costs 10% less", () => {
  assert.equal(unitPrice(1099, "monthly"), 989);
  assert.equal(unitPrice(1099, null), 1099);
});
