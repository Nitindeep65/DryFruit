// Which festival shows on which day, and mistakes that are easy to make in the calendar.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve: (name, context, next) => next(/^\.\.?\/(festivals|posts)$/.test(name) ? `${name}/index.ts` : /^\.\.?\/[^.]+$/.test(name) ? `${name}.ts` : name, context),
});
const { dressingOf, festivals, festivalDay, festivalsWith, findChangeErrors, nextDates, pickFestival, stripOf, todayInIndia, NO_SWITCHES } = await import("../lib/festivals/index.ts");
const { sceneOf } = await import("../lib/scenes.ts");
const { products } = await import("../lib/data.ts");

const shown = (day, choices = {}, allOff = false) => pickFestival(day, { allOff, choices, changes: {} })?.id ?? null;

test("a festival shows on its dates and on no others", () => {
  assert.equal(shown("2026-12-30"), "snow-festival");
  assert.equal(shown("2027-01-11"), "lohri");
  assert.equal(shown("2027-01-17"), null);
});

test("a short festival shows in the middle of a long one", () => {
  assert.equal(shown("2027-01-01"), "new-year");
  assert.equal(shown("2027-01-03"), "snow-festival");
  assert.equal(shown("2027-03-06"), "herath");
});

test("the owner's switch wins over the dates", () => {
  assert.equal(shown("2027-01-01", { "new-year": "off" }), "snow-festival");
  assert.equal(shown("2027-07-01", { diwali: "on" }), "diwali");
  assert.equal(shown("2027-01-01", { diwali: "on" }), "diwali");
  assert.equal(shown("2027-01-01", { diwali: "on" }, true), null);
});

test("the day changes at midnight in India, wherever the server stands", () => {
  assert.equal(todayInIndia(new Date("2026-12-31T18:29:00Z")), "2026-12-31");
  assert.equal(todayInIndia(new Date("2026-12-31T18:31:00Z")), "2027-01-01");
});

test("the day of the festival is named only before it comes", () => {
  const diwali = festivals.find(({ id }) => id === "diwali");
  assert.match(festivalDay(diwali, "2027-10-20"), /Friday.*29 October/);
  assert.equal(festivalDay(diwali, "2027-10-29"), null);
  assert.equal(nextDates(diwali, "2099-01-01"), null);
});

test("nothing is switched off or changed to begin with", () => assert.deepEqual(NO_SWITCHES, { allOff: false, choices: {}, changes: {} }));

test("the owner's dates and words take the place of the calendar's for one year only", () => {
  const changes = { diwali: { dates: { from: "2027-10-20", until: "2027-10-31", day: "2027-10-28" }, title: "Our Diwali" } };
  const diwali = festivalsWith({ changes }).find(({ id }) => id === "diwali");
  const before = festivals.find(({ id }) => id === "diwali");
  assert.equal(diwali.title, "Our Diwali");
  assert.equal(diwali.text, before.text);
  assert.deepEqual(diwali.dates.filter(({ from }) => from.startsWith("2027")), [changes.diwali.dates]);
  assert.equal(diwali.dates.filter(({ from }) => !from.startsWith("2027")).length, before.dates.filter(({ from }) => !from.startsWith("2027")).length);
  const on = (day) => pickFestival(day, { ...NO_SWITCHES, changes })?.id;
  assert.equal(on("2027-10-31"), "diwali");
  assert.notEqual(on("2027-11-02"), "diwali");
});

test("New Year greets the right year, in its words and in its picture", () => {
  const on = (day, changes = {}) => festivalsWith({ changes }, day).find(({ id }) => id === "new-year");
  for (const [day, year] of [["2026-12-31", "2027"], ["2027-01-02", "2027"], ["2027-01-20", "2027"], ["2027-12-01", "2028"], ["2027-12-30", "2028"]]) {
    const { strip, title, scene } = on(day);
    assert.ok(strip.includes(year) && title.includes(year), `${day}: ${strip}, ${title}`);
    assert.equal(sceneOf(scene.name).files, `/festivals/newyear-${year}`);
  }
  assert.ok(pickFestival("2027-01-05", { ...NO_SWITCHES, choices: { "new-year": "on" } }).strip.includes("2027"), "also when the owner leaves it on for longer");
  assert.ok(on("2027-12-25", { "new-year": { dates: { from: "2027-12-24", until: "2027-12-30" } } }).title.includes("2028"), "also when the owner ends it in the old year");
  assert.equal(on("2027-12-30", { "new-year": { title: "Hello {year}" } }).title, "Hello 2028");
  assert.equal(sceneOf("newyear-2099").files, "/festivals/newyear", "a year that nobody has drawn has a picture too");
});

test("dates and words that make no sense are refused", () => {
  const wrong = (change) => Object.keys(findChangeErrors(change));
  assert.deepEqual(wrong({ dates: { from: "2027-10-20", until: "2027-10-31" }, title: "Fine" }), []);
  assert.deepEqual(wrong({ dates: { from: "2027-10-20", until: "2027-10-10" } }), ["until"]);
  assert.deepEqual(wrong({ dates: { from: "2027-01-01", until: "2027-12-31" } }), ["until"]);
  assert.deepEqual(wrong({ dates: { from: "soon", until: "2027-10-10" } }), ["from"]);
  assert.deepEqual(wrong({ dates: { from: "2027-10-20", until: "2027-10-31", day: "2027-11-05" } }), ["day"]);
  assert.deepEqual(wrong({ title: " ", strip: "x".repeat(61), text: 5 }).sort(), ["strip", "text", "title"]);
});

/** Contrast of two #rrggbb colours as WCAG measures it. */
function contrast(a, b) {
  const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const token = (name) => css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))[1];

const isThere = (path) => readFileSync(new URL(`../public${path}`, import.meta.url));

test("the pictures of fireworks and colour are there", () => {
  for (const name of ["firework-gold", "firework-rose", "firework-blue", "powder-pink", "powder-yellow", "powder-green", "powder-violet"]) isThere(`/festivals/${name}.webp`);
});

for (const festival of festivalsWith(NO_SWITCHES)) {
  test(`the calendar entry of ${festival.name} is complete`, () => {
    const { id, dates, title, strip, text, scene, colours, shelf } = festival;
    assert.equal(festivals.filter((other) => other.id === id).length, 1, "each id only once");
    for (const { from, until, day } of dates) {
      for (const date of [from, until, day ?? from]) assert.equal(new Date(`${date}T00:00Z`).toISOString().slice(0, 10), date);
      assert.ok(from <= until && (!day || (from <= day && day <= until)), `${from} to ${until}`);
    }
    assert.ok(title.length <= 40 && strip.length <= 60 && shelf.badge.length <= 18, "short enough for a phone");
    assert.ok(![title, strip, text].some((words) => words.includes("{")), "every year is filled in");
    for (const slug of shelf.slugs) assert.ok(products.some((product) => product.slug === slug), slug);
    assert.ok(contrast(colours.ground, token(colours.words === "light" ? "cream" : "walnut")) >= 5.5, "the words can be read");
    assert.ok(contrast(stripOf(festival), token("cream")) >= 5.5, "the line at the top can be read");
    const { style } = dressingOf(festival);
    for (const part of ["mark", "trim"]) isThere(style[`--festival-${part}`].slice(4, -1));
    if (scene) for (const size of ["1600", "2400", "phone-800", "phone-1200"]) isThere(`${sceneOf(scene.name).files}-${size}.webp`);
  });
}

test("an article that is ready goes online on its day, in Indian time", async () => {
  const { postsAbout, stageOfPost } = await import("../lib/blog/index.ts");
  const about = postsAbout("kashmiri-almonds", 99).map(({ slug }) => slug);
  assert.ok(about.indexOf("kashmiri-vs-california-almonds") < about.indexOf("pieces-in-100-g-of-dry-fruits"), "an article whose subject is the food stands before one that shows it");
  assert.ok(!about.includes("what-gi-tag-means-for-walnuts"));
  assert.ok(postsAbout("medjool-dates").every((post) => stageOfPost(post) === "online"), "a product page names no article that waits for its day");
  const post = { status: "published", published: "2027-01-15" };
  assert.equal(stageOfPost(post, "2027-01-14"), "waiting");
  assert.equal(stageOfPost(post, "2027-01-15"), "online");
  assert.equal(stageOfPost({ ...post, status: "draft" }, "2027-02-01"), "draft", "a draft never goes online by itself");
});
