#!/usr/bin/env node
/**
 * Responsive audit: opens pages in the locally installed Chrome at several
 * device sizes and reports layout problems. Read-only: it only loads pages.
 *
 *   node scripts/responsive-audit.mjs                         all storefront pages
 *   node scripts/responsive-audit.mjs --paths=/shop,/track    selected pages
 *   node scripts/responsive-audit.mjs --widths=320,768        selected widths
 *   node scripts/responsive-audit.mjs --shots=.audit          also save screenshots
 *   node scripts/responsive-audit.mjs --workers=2            fewer pages at once (default: up to 6)
 *   node scripts/responsive-audit.mjs --base=http://localhost:3000
 *
 * Exit code is 1 when a page fails to load, scrolls sideways or throws.
 */
import { mkdir } from "node:fs/promises";
import { availableParallelism } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.length ? v.join("=") : "true"];
  })
);

const base = (args.base || "http://localhost:3100").replace(/\/$/, "");

const DEVICES = [
  { name: "small-phone", width: 320, height: 568, touch: true },
  { name: "phone", width: 375, height: 667, touch: true },
  { name: "large-phone", width: 430, height: 932, touch: true },
  { name: "phone-landscape", width: 844, height: 390, touch: true },
  { name: "tablet", width: 768, height: 1024, touch: true },
  { name: "tablet-landscape", width: 1024, height: 768, touch: true },
  { name: "laptop", width: 1440, height: 900, touch: false },
  { name: "wide", width: 1920, height: 1080, touch: false },
];

const PATHS = [
  "/", "/shop", "/gifting", "/nutrition", "/dry-fruit-calculator", "/why-us", "/track", "/support",
  "/terms", "/reviews", "/blog", "/blog/kashmiri-vs-california-almonds", "/checkout",
];

const widths = args.widths?.split(",").map(Number);
const devices = widths ? DEVICES.filter((d) => widths.includes(d.width)) : DEVICES;
let paths = args.paths?.split(",");

if (!paths) {
  paths = [...PATHS];
  // Product slugs differ between the database and the file store, so ask the app.
  const res = await fetch(`${base}/api/products?limit=1`).then((r) => r.json()).catch(() => null);
  const slug = res?.products?.[0]?.slug;
  if (slug) paths.push(`/product/${slug}`);
}

/** Runs in the page. */
function inspect({ touch }) {
  const vw = document.documentElement.clientWidth;
  const label = (el) => {
    const text = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const cls = typeof el.className === "string" ? el.className.split(/\s+/).slice(0, 5).join(".") : "";
    return `<${el.tagName.toLowerCase()}> "${text}" .${cls}`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  // Content inside a clipping or scrolling ancestor cannot widen the page.
  const contained = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (getComputedStyle(p).overflowX !== "visible") return true;
    }
    return false;
  };

  const all = [...document.body.querySelectorAll("*")];

  const overflowing = all
    .filter((el) => visible(el) && !contained(el) && el.getBoundingClientRect().right > vw + 1)
    .map((el) => `${label(el)} right=${Math.round(el.getBoundingClientRect().right)}`);

  // Text cut off without an ellipsis: the reader cannot tell anything is missing.
  // `sr-only` is hidden on purpose: "Skip to the page" shows itself when it gets the focus.
  const clipped = all
    .filter((el) => {
      if (!visible(el) || el.classList.contains("sr-only") || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false;
      const s = getComputedStyle(el);
      return s.overflowX === "hidden" && s.textOverflow !== "ellipsis" && s.webkitLineClamp === "none" &&
        el.clientWidth > 2 && el.scrollWidth > el.clientWidth + 2;
    })
    .map(label);

  const interactive = [...document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,[role=button]")].filter(visible);

  // WCAG 2.2 minimum is 24px; links inside running text are exempt.
  const smallTargets = !touch ? [] : interactive
    .filter((el) => {
      if (el.tagName === "A" && getComputedStyle(el).display === "inline") return false;
      const r = el.getBoundingClientRect();
      return r.width < 24 || r.height < 24;
    })
    .map((el) => {
      const r = el.getBoundingClientRect();
      return `${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`;
    });

  const unnamed = interactive
    .filter((el) => {
      // A picture beside a link to the same page is kept from the keyboard and screen readers.
      if (el.closest("[aria-hidden=true]") && el.tabIndex < 0) return false;
      if (["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) {
        return !el.labels?.length && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby");
      }
      return !el.textContent.trim() && !el.getAttribute("aria-label") && !el.getAttribute("title") && !el.querySelector("img[alt]:not([alt=''])");
    })
    .map((el) => `${label(el)} ${el.getAttribute("placeholder") || ""}`.trim());

  // iOS Safari zooms the page when a focused field is under 16px.
  const zoomInputs = !touch ? [] : interactive
    .filter((el) => /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/checkbox|radio/.test(el.type) && parseFloat(getComputedStyle(el).fontSize) < 16)
    .map((el) => `${label(el)} ${el.getAttribute("placeholder") || ""} ${getComputedStyle(el).fontSize}`);

  const tinyText = all.filter((el) =>
    visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) &&
    parseFloat(getComputedStyle(el).fontSize) < 11
  ).length;

  return {
    sideways: document.documentElement.scrollWidth - vw,
    h1: document.querySelectorAll("h1").length,
    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && visible(i)).map((i) => i.currentSrc || i.src),
    overflowing, clipped, smallTargets, unnamed, zoomInputs, tinyText,
  };
}

const uniq = (a) => [...new Set(a)];
const browser = await chromium.launch({ channel: "chrome", headless: true });
if (args.shots) await mkdir(args.shots, { recursive: true });

let failed = false;

async function audit(p, d) {
  const lines = [];
  const context = await browser.newContext({
    viewport: { width: d.width, height: d.height },
    hasTouch: d.touch, isMobile: d.touch, deviceScaleFactor: args.shots && d.touch ? 2 : 1,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    const badResponses = [];
    page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]));
    page.on("response", (r) => {
      if (r.status() >= 400 && r.url().startsWith(base)) badResponses.push(`${r.status()} ${r.url().slice(base.length, base.length + 90)}`);
    });

    const res = await page.goto(base + p, { waitUntil: "load", timeout: 45_000 });
    if (!res || res.status() >= 400) throw new Error(`HTTP ${res?.status()}`);
    // Scroll through so lazy images and in-view animations run, then return to the top.
    await page.waitForTimeout(600);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
        scrollTo(0, y);
        await new Promise((f) => setTimeout(f, 40));
      }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(700);
    const r = await page.evaluate(inspect, { touch: d.touch });
    if (args.shots) {
      const file = `${p === "/" ? "home" : p.slice(1).replace(/\W+/g, "-")}-${d.width}.png`;
      await page.screenshot({ path: path.join(args.shots, file) });
    }

    if (r.sideways > 0 || errors.length) failed = true;
    const add = (name, list) => {
      const u = uniq(list);
      if (u.length) lines.push(`${name} (${u.length}):`, ...u.slice(0, Number(args.max || 4)).map((x) => `    ${x}`));
    };
    if (r.sideways > 0) lines.push(`SIDEWAYS SCROLL by ${r.sideways}px`);
    add("past right edge", r.overflowing);
    add("text cut off", r.clipped);
    add("tap target under 24px", r.smallTargets);
    add("control without a name", r.unnamed);
    add("field under 16px (iOS zoom)", r.zoomInputs);
    add("broken image", r.broken);
    add("failed request", badResponses);
    add("page error", errors);
    if (r.h1 !== 1) lines.push(`h1 count: ${r.h1}`);
    if (r.tinyText) lines.push(`text under 11px: ${r.tinyText} elements`);
  } catch (e) {
    failed = true;
    lines.push(`LOAD FAILED ${e.message.split("\n")[0]}`);
  } finally {
    await context.close();
  }
  return lines;
}

// Compile each route once first: a dev server builds pages on first request,
// and that wait would otherwise be counted against the page being measured.
await Promise.all(paths.map((p) => fetch(base + p).then((r) => r.arrayBuffer()).catch(() => null)));

// A small pool keeps the run short without swamping the machine.
const jobs = paths.flatMap((p) => devices.map((d) => ({ p, d })));
const results = new Map();
const workers = Number(args.workers || Math.max(2, Math.min(6, Math.floor(availableParallelism() / 2))));
let next = 0;
await Promise.all(Array.from({ length: workers }, async () => {
  while (next < jobs.length) {
    const { p, d } = jobs[next++];
    results.set(`${p}|${d.width}`, await audit(p, d));
  }
}));

for (const p of paths) {
  console.log(`\n## ${p}`);
  for (const d of devices) {
    const lines = results.get(`${p}|${d.width}`);
    console.log(`  ${d.width} ${d.name}: ${lines.length ? "" : "ok"}`);
    for (const l of lines) console.log(`    ${l}`);
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
