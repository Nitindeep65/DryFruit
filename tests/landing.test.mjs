// What the landing page shows depends on what is sold. The live shop sells other products than the starter data.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve: (name, context, next) => next(/^\.\.?\/[^.]+$/.test(name) ? `${name}.ts` : name, context),
});
const { cameraAt, stopsOf, wayBetween } = await import("../lib/journey.ts");
const { findKind, findSameProduct, foodsOnSale, isSameKind, namesOfKinds } = await import("../lib/same-product.ts");
const { momentsWith } = await import("../lib/moments.ts");

const product = (slug, origin = "") => ({ slug, origin, variants: [{ inStock: true }] });
const live = [
  product("premium-whole-cashews-w320"), product("medjool-dates", "Rajasthan, India"),
  product("kashmiri-almonds", "Budgam, Kashmir"), product("kashmiri-walnuts", "Kashmir Valley, India"),
];

test("the journey stops only where a product names its place, from the valley to the sea", () => {
  const stops = stopsOf(live);
  assert.deepEqual(stops.map(({ place }) => place), ["Budgam", "Kashmir Valley", "Rajasthan"]);
  assert.ok(stops.every(({ x }, i) => i === 0 || x > stops[i - 1].x));
  assert.equal(stopsOf([product("figs", "Turkey")]).length, 0, "a place we cannot draw gets no stop");
  const many = stopsOf(Array.from({ length: 9 }, (_, i) => product(`nut-${i}`, "Kashmir")));
  assert.equal(new Set(many.map(({ x }) => x)).size, many.length, "no two signs stand on one spot");
});

test("the camera starts at the first stop, rests at each one and ends at the last", () => {
  const stops = stopsOf(live);
  const { length, ends } = wayBetween(stops);
  assert.ok(length > 1);
  assert.equal(ends.at(0), 0);
  assert.ok(Math.abs(ends.at(-1) - 1) < 1e-9);
  stops.forEach(({ x }, i) => assert.deepEqual(cameraAt(ends[i], stops, ends), { x, nearest: i }));
  let before = -Infinity;
  for (let done = 0; done <= 1; done += 0.01) {
    const { x } = cameraAt(done, stops, ends);
    assert.ok(x >= before, "it never goes back");
    before = x;
  }
  assert.deepEqual(cameraAt(0.5, stops.slice(0, 1), [0]), { x: stops[0].x, nearest: 0 }, "one stop");
});

test("other dates will do for a picture, but not where an amount is told", () => {
  assert.equal(findKind(live, "kashmiri-mazafati-dates")?.slug, "medjool-dates");
  const box = { ...product("dates-and-nuts-box"), category: "gift-boxes" };
  assert.equal(findKind([box, ...live], "kashmiri-mazafati-dates")?.slug, "medjool-dates", "a gift box is no bowl of dates");
  assert.equal(findSameProduct(live, "kashmiri-mazafati-dates"), undefined);
  assert.equal(findSameProduct(live, "kashmiri-mamra-almonds")?.slug, "kashmiri-almonds");
  assert.ok(!isSameKind("kashmiri-walnuts", "kashmiri-almonds"));
  assert.ok(!isSameKind("chilgoza", "chironji"), "two unknown foods are not the same");
  assert.equal(namesOfKinds([product("raisins-kishmish"), product("dried-figs-anjeer")]), "Raisins, figs");
  assert.equal(namesOfKinds([...live, product("mazafati-dates")]), "Cashews, dates, almonds, walnuts");
});

test("every occasion has something to buy, and nothing that is sold out", () => {
  assert.ok(momentsWith(live).every(({ products }) => products.length > 0 && new Set(products).size === products.length));
  const soldOut = live.map((each) => ({ ...each, variants: [{ inStock: false }] }));
  assert.equal(momentsWith(soldOut).length, 0);
});

test("titles name only foods on sale, and Kashmir only for foods that all come from there", () => {
  assert.deepEqual(foodsOnSale(live), { all: "almonds, walnuts, cashews and dates", kashmiri: "almonds and walnuts", others: "cashews and dates" });
  assert.equal(foodsOnSale([...live, product("californian-almonds", "California")]).kashmiri, "walnuts");
  assert.equal(foodsOnSale([]).all, "");
});
