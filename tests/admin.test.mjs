// What the admin area counts, and what it warns about. A mistake here tells the owner something untrue.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve: (name, context, next) => next(name === "./festivals" ? "./festivals/index.ts" : /^\.\.?\/[^.]+$/.test(name) ? `${name}.ts` : name, context),
});
const { clickOn, sourceOfVisit, stepsOf } = await import("../lib/traffic.ts");
const { addDays, trafficReport } = await import("../lib/traffic-report.ts");
const { WAYS, SOURCES } = await import("../lib/traffic.ts");
const { salesReport, todoFrom } = await import("../lib/sales-report.ts");
const { isCertain, paymentWords, stageOf } = await import("../lib/order-stage.ts");
const { READY_TEXTS } = await import("../app/admin/products/ready-texts.ts");
const { googleCodeFrom } = await import("../lib/search-code.ts");
const { visitorAddress } = await import("../lib/visitor-address.ts");
const { oddPacks, packProblem, priceDoubt } = await import("../lib/price-check.ts");
const { unprovenWords } = await import("../lib/claim-check.ts");
const { products } = await import("../lib/data.ts");
const { cleanTrackingNumber, findParcelErrors } = await import("../lib/couriers.ts");

const shop = "https://www.valleynuts.shop/";

test("a visit is counted under the site it came from", () => {
  const from = (referrer, address = shop) => sourceOfVisit(referrer, address);
  assert.equal(from("https://www.google.co.in/"), "google");
  assert.equal(from("android-app://com.google.android.gm/"), "email");
  assert.equal(from("https://l.instagram.com/?u=x"), "instagram");
  assert.equal(from("https://chatgpt.com/"), "ai");
  assert.equal(from("https://example.org/list"), "other");
  assert.equal(from(""), "direct");
  assert.equal(from("", `${shop}?utm_source=whatsapp`), "whatsapp");
});

test("going on inside the shop, signing in and paying are not new visits", () => {
  for (const referrer of [`${shop}shop`, "https://accounts.google.com/", "https://api.razorpay.com/v1/x"]) assert.equal(sourceOfVisit(referrer, shop), null, referrer);
});

test("a parcel has a courier and a number, or neither", () => {
  assert.equal(cleanTrackingNumber(" 1234 5678 ab "), "12345678AB");
  assert.deepEqual(findParcelErrors({ courierName: "Blue Dart", trackingNumber: "12345678AB" }), {});
  assert.deepEqual(findParcelErrors({ courierName: null, trackingNumber: null }), {});
  for (const courierName of ["", null, undefined, "<b>x</b>", "javascript:alert(1)", { a: 1 }]) assert.ok(findParcelErrors({ courierName, trackingNumber: "12345" }).courierName, String(courierName));
  for (const trackingNumber of ["", null, "12", "a b c d e", "1".repeat(41), "12345<"]) assert.ok(findParcelErrors({ courierName: "DTDC", trackingNumber }).trackingNumber, String(trackingNumber));
});

test("a click is counted under what it is for", () => {
  assert.equal(clickOn({ mark: "add-to-cart", path: "/" }), "add-to-cart");
  assert.equal(clickOn({ mark: "constructor", path: "/" }), "other");
  assert.equal(clickOn({ href: "/product/kashmiri-walnuts?pack=250g", path: "/" }), "product");
  assert.equal(clickOn({ href: "#main", path: "/shop" }), "other");
  assert.equal(clickOn({ href: "mailto:a@example.com", path: "/" }), "contact");
  assert.deepEqual(stepsOf("/checkout"), ["cart", "checkout"]);
});

test("the figures compare a period with the one before, but only when both were counted", () => {
  const rows = [
    { day: "2026-12-30", kind: "visit", name: "google", count: 5 },
    { day: "2026-12-24", kind: "visit", name: "direct", count: 2 },
    { day: "2026-12-23", kind: "visit", name: "google", count: 4 },
    { day: "2026-12-30", kind: "page", name: "/product/nuts", count: 3 },
    { day: "2026-12-30", kind: "click", name: "gone", count: 9 },
  ];
  const report = (since) => trafficReport(rows, { today: "2026-12-30", days: 7, since, titles: { "/product/nuts": "Nuts" } });
  assert.deepEqual(report("2026-12-01").visits, { now: 7, before: 4 });
  assert.equal(report("2026-12-20").visits.before, null);
  assert.equal(report("2026-12-01").perDay.length, 7);
  assert.equal(report("2026-12-01").sources[0].label, "Google");
  assert.equal(report("2026-12-01").pages[0].label, "Nuts");
  assert.deepEqual(report("2026-12-01").clickList, [], "a name nobody knows is left out");
  assert.equal(addDays("2026-12-30", 3), "2027-01-02");
});

const order = (id, more) => ({ id, createdAt: "2026-12-30T06:00:00Z", total: 500, city: "Pune", orderStatus: "pending", paymentStatus: "pending", paymentMethod: "cod", ...more });

test("only money that came or will come counts as sales", () => {
  const orders = [
    order(1),
    order(2, { paymentMethod: "razorpay", paymentStatus: "completed", total: 300, city: "pune " }),
    order(3, { paymentMethod: "razorpay" }),
    order(4, { orderStatus: "cancelled", paymentStatus: "completed" }),
    order(5, { paymentStatus: "refunded" }),
    // 1 January in India, although it is still December in London.
    order(6, { createdAt: "2026-12-31T19:00:00Z" }),
  ];
  const report = salesReport(orders, [{ orderId: 1, name: "Nuts", quantity: 2, total: 500 }, { orderId: 3, name: "Never paid", quantity: 1, total: 500 }], { today: "2026-12-31", days: 7, since: null });
  assert.equal(report.revenue.now, 800);
  assert.equal(report.average, 400);
  assert.deepEqual(report.cities, [{ city: "Pune", orders: 2, revenue: 800 }]);
  assert.deepEqual(report.products, [{ name: "Nuts", packs: 2, revenue: 500 }]);
  assert.deepEqual(todoFrom(orders), { toPack: 4, checkRefund: 1 });
});

test("every order is counted under the way its visit began", () => {
  const orders = [order(1, { source: "google" }), order(2, { source: "google", total: 300 }), order(3, { source: null }), order(4, { source: "ai", orderStatus: "cancelled" })];
  assert.deepEqual(salesReport(orders, [], { today: "2026-12-31", days: 7, since: null }).sources, [{ source: "google", orders: 2, revenue: 800 }, { source: null, orders: 1, revenue: 500 }]);
  assert.deepEqual(WAYS.flatMap(({ sources }) => sources).sort(), Object.keys(SOURCES).sort(), "each way to the shop is in one group");
});

test("an order says what the owner has to do", () => {
  assert.equal(stageOf(order(1)), "new");
  assert.deepEqual(["new", "processing", "shipped", "delivered", "unpaid", "cancelled"].filter(isCertain), ["new", "processing", "shipped", "delivered"]);
  assert.equal(stageOf(order(1, { paymentMethod: "COD" })), "new");
  assert.equal(stageOf(order(1, { paymentMethod: "razorpay" })), "unpaid");
  assert.equal(paymentWords(order(1, { orderStatus: "cancelled", paymentStatus: "completed" })), "Paid, check refund");
});

test("one home cannot get more tries with more IPv6 addresses", () => {
  const address = (ip) => visitorAddress(new Headers({ "x-real-ip": ip }));
  assert.equal(address("2405:201:1:2:aaaa::1"), address("2405:0201:0001:0002:bbbb:1:2:3"));
  assert.notEqual(address("2405:201:1:2::1"), address("2405:201:1:3::1"));
  assert.equal(address("::ffff:10.0.0.1"), "10.0.0.1");
});

test("a price that is a slip of the finger is noticed", () => {
  const pack = (weight, price, weightUnit = "g") => ({ weight, weightUnit, price });
  const doubt = (name, ...packs) => priceDoubt(name, packs[0], packs);
  assert.equal(doubt("Kashmiri Mamra Almonds", pack(250, 2), pack(500, 849)).suggestion, 449);
  assert.equal(doubt("Kashmiri Mamra Almonds", pack(500, 849), pack(250, 2)), null, "the right price of the two is left alone");
  assert.equal(doubt("Kashmiri Walnuts", pack(1000, 1399), pack(250, 399)), null);
  assert.match(doubt("Premium Whole Cashews (W320)", pack(1, 599, "kg")).text, /₹900 to ₹1,400/);
  assert.match(doubt("Raisins", pack(250, 39), pack(500, 399)).text, /₹16 in this pack and ₹80/);
  assert.equal(doubt("Gift box", { weight: 1, weightUnit: "ml", price: 3 }), null);
});

test("a price that the owner has confirmed is not asked about again, until it changes", () => {
  const packs = (price) => [{ sku: "A", weight: 250, weightUnit: "g", price }, { sku: "B", weight: 500, weightUnit: "g", price: 849 }];
  const odd = (price, meant) => oddPacks("Kashmiri Mamra Almonds", packs(price), meant).map(({ sku }) => sku);
  assert.deepEqual(odd(2, {}), ["A"]);
  assert.deepEqual(odd(2, { A: 2 }), []);
  assert.deepEqual(odd(3, { A: 2 }), ["A"]);
  const boxes = [{ sku: "A", weight: 250, weightUnit: "g", price: 1299 }, { sku: "B", weight: 500, weightUnit: "g", price: 9 }];
  assert.deepEqual(oddPacks("Gift box", boxes, { B: 9 }), [], "a confirmed price does not make the other pack look wrong");
});

test("the prices of the starter products are believable", () => {
  for (const { name, variants } of products) for (const variant of variants) assert.equal(priceDoubt(name, variant, variants), null, `${name} ${variant.weight} g`);
});

test("a pack without a price or a weight is refused", () => {
  assert.equal(packProblem([{ weight: 250, price: 299 }]), null);
  assert.equal(packProblem(undefined), null, "a change of the text sends no packs");
  for (const packs of ["x", [null], [{ weight: 250 }], [{ weight: 250, price: 0 }], [{ weight: 250, price: "NaN" }], [{ weight: 0, price: 5 }]]) assert.ok(packProblem(packs), JSON.stringify(packs));
});

test("words that need a paper are found, and true ones are left alone", () => {
  assert.deepEqual(unprovenWords("Every batch is lab-tested for aflatoxins."), ["lab-tested", "aflatoxins"]);
  assert.deepEqual(unprovenWords("No Artificial Flavors or Preservatives"), ["No Artificial Flavors or Preservatives"]);
  assert.deepEqual(unprovenWords("Best before 6 months. Whole, plain and unsalted.", null), []);
  for (const { name, shortDescription, description } of products) assert.deepEqual(unprovenWords(shortDescription, description), [], name);
});

test("the ready texts for new products claim nothing, and leave the place to the owner", () => {
  for (const { name, shortDescription, description } of READY_TEXTS) {
    assert.deepEqual(unprovenWords(name, shortDescription, description), [], name);
    assert.doesNotMatch(`${name} ${shortDescription} ${description}`, /kashmir|ladakh|\biran|afghan|california/i, `${name}: the place is for the owner to say`);
    assert.ok(shortDescription.length <= 155 && description.length > 150, name);
  }
});

test("the code for Google is found in what people paste", () => {
  const code = "x9Yz_-".repeat(7);
  for (const text of [code, ` ${code}\n`, `<meta name="google-site-verification" content="${code}" />`, `<meta name='google-site-verification' content='${code}'>`, `<meta name=“google-site-verification” content=“${code}” />`, `google-site-verification=${code}`]) assert.equal(googleCodeFrom(text), code, text);
  for (const text of ["", "short", null, 5, "https://search.google.com/search-console", `${code}"><script>`, "a".repeat(600)]) assert.equal(googleCodeFrom(text), null);
});
