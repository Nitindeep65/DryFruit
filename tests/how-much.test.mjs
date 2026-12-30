// The calculator "How much do you need?": portions as in the articles, and the packs that cost least.
import assert from "node:assert/strict";
import { test } from "node:test";
import { amount, cheapestPacks, foodsThatFit, gramsFor, PLANS, shareAmong, sumOf } from "../lib/how-much.ts";

const plan = (id) => PLANS.find((each) => each.id === id);
const almonds = [{ grams: 250, price: 350 }, { grams: 500, price: 849 }];
const walnuts = [{ grams: 250, price: 399 }, { grams: 500, price: 749 }, { grams: 1000, price: 1399 }];
const cashews = [{ grams: 1000, price: 599 }];
const short = (chosen) => chosen.map(({ pack, count }) => `${count}x${pack.grams}`).join("+");
const weight = (chosen) => chosen.reduce((sum, { pack, count }) => sum + pack.grams * count, 0);
const cost = (chosen) => chosen.reduce((sum, { pack, count }) => sum + pack.price * count, 0);

test("the portions are those of the article about weddings", () => {
  assert.deepEqual([50, 100, 200, 500].map((guests) => gramsFor(guests, plan("wedding"))), [1100, 2200, 4400, 11000]);
  assert.deepEqual([50, 100, 200, 500].map((guests) => gramsFor(guests, plan("gifts"))), [5500, 11000, 22000, 55000]);
});

test("the sum and the amount read well", () => {
  assert.equal(gramsFor(6, plan("evening")), 180);
  assert.equal(sumOf(6, plan("evening")), "6 people × 30 g");
  assert.equal(sumOf(1, plan("week")), "1 person × 30 g × 7 days");
  assert.equal(sumOf(100, plan("wedding")), "100 people × 20 g + 10% spare");
  assert.deepEqual([amount(180), amount(1260), amount(11000)], ["180 g", "1.26 kg", "11 kg"]);
});

test("takes the packs that cost least, also when two small ones are cheaper than a large one", () => {
  assert.equal(short(cheapestPacks(500, almonds)), "2x250");
  assert.equal(short(cheapestPacks(500, walnuts)), "1x500");
  assert.equal(short(cheapestPacks(1300, walnuts)), "1x1000+1x500");
  assert.equal(short(cheapestPacks(1100, walnuts)), "1x1000+1x250");
  assert.equal(short(cheapestPacks(10, cashews)), "1x1000");
  assert.deepEqual(cheapestPacks(0, walnuts), []);
  assert.deepEqual(cheapestPacks(100, []), []);
});

test("nothing costs less and is enough: compared with every other way", () => {
  for (let grams = 50; grams <= 4000; grams += 150) {
    let least = Infinity;
    for (let a = 0; a <= 16; a++) for (let b = 0; b <= 8; b++) for (let c = 0; c <= 4; c++)
      if (a * 250 + b * 500 + c * 1000 >= grams) least = Math.min(least, a * 399 + b * 749 + c * 1399);
    const chosen = cheapestPacks(grams, walnuts);
    assert.ok(weight(chosen) >= grams);
    assert.equal(cost(chosen), least, `${grams} g`);
  }
});

test("shares the amount: one pack of each food first, then more", () => {
  assert.deepEqual(shareAmong(180, [almonds, walnuts]).map(short), ["1x250", "1x250"]);
  assert.deepEqual(shareAmong(840, [almonds, walnuts]).map(short), ["2x250", "1x500"]);
  assert.deepEqual(shareAmong(1300, [almonds, walnuts, cashews]).map(short), ["1x250", "1x250", "1x1000"]);
  assert.deepEqual(shareAmong(100, []), []);
  for (const grams of [30, 900, 5000, 450000]) assert.ok(shareAmong(grams, [almonds, walnuts, cashews]).reduce((sum, chosen) => sum + weight(chosen), 0) >= grams);
});

test("suggests two foods, and more only when a pack of each is not far too much", () => {
  const small = [250, 250, 250, 1000];
  assert.equal(foodsThatFit(180, small), 2);
  assert.equal(foodsThatFit(600, small), 3);
  assert.equal(foodsThatFit(1260, small), 3);
  assert.equal(foodsThatFit(1400, small), 4);
  assert.equal(foodsThatFit(5000, [500]), 1);
  assert.equal(foodsThatFit(5000, []), 0);
});
