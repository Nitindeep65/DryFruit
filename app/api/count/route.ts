import { NextRequest, NextResponse, userAgent } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { posts } from "@/lib/blog";
import { todayInIndia } from "@/lib/festivals";
import { addCounts, type Count } from "@/lib/persistence/counters";
import { listProducts } from "@/lib/persistence/products";
import { isTooMany } from "@/lib/rate-limit";
import { safeError } from "@/lib/safe-error";
import { CLICKS, isFromSearch, OTHER_PAGE, PAGES, SOURCES, STEPS } from "@/lib/traffic";

/**
 * Adds one visitor's pages and clicks to the totals of the day. Saves nothing about the visitor:
 * the address below is only compared for a minute, in memory, so that one computer cannot flood the figures.
 */
const MAX_LENGTH = 4000;
const MAX_PAGES = 30;
const MAX_CLICKS = 30; // of one kind; a page sends its clicks every 5 seconds
// Many phones in India share one address, so these leave room.
const MAX_MESSAGES_A_MINUTE = 200;
const MAX_VISITS_A_MINUTE = 30;

let known = { slugs: new Set<string>(), until: 0 };
/** Asked at most once a minute, so counting does not slow the shop. */
async function productSlugs() {
  if (known.until < Date.now()) {
    const { products } = await listProducts({ limit: 500 });
    known = { slugs: new Set(products.map(({ slug }) => slug)), until: Date.now() + 60_000 };
  }
  return known.slugs;
}

/** The page's name in the totals. An address that the shop does not have counts as "other". */
async function pageName(path: unknown) {
  if (typeof path !== "string") return OTHER_PAGE;
  if (Object.hasOwn(PAGES, path)) return path;
  const [, group, slug] = path.match(/^\/(product|blog)\/([a-z0-9-]{1,100})$/) ?? [];
  if (group === "product" && (await productSlugs()).has(slug)) return path;
  if (group === "blog" && posts.some((post) => post.slug === slug)) return path;
  return OTHER_PAGE;
}

const isKnown = <T extends object>(list: T, name: unknown): name is keyof T & string => typeof name === "string" && Object.hasOwn(list, name);

export async function POST(request: NextRequest) {
  const done = new NextResponse(null, { status: 204 });
  try {
    // Other websites cannot add to the figures. Browsers send this header by themselves.
    if ((request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin") return done;
    const { isBot, ua } = userAgent(request);
    if (isBot || !ua || /headless|lighthouse/i.test(ua)) return done;
    if (isTooMany("count", request.headers, MAX_MESSAGES_A_MINUTE)) return NextResponse.json({ success: false }, { status: 429 });
    // The owner looking at the shop is not a customer.
    if (await isAdmin()) return done;

    const text = await request.text();
    if (text.length > MAX_LENGTH) return NextResponse.json({ success: false }, { status: 413 });
    let sent: Record<string, unknown>;
    try {
      sent = Object(JSON.parse(text));
    } catch {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const totals = new Map<string, Count>();
    const add = (kind: Count["kind"], name: string, count = 1) => {
      const key = `${kind} ${name}`;
      totals.set(key, { kind, name, count: (totals.get(key)?.count ?? 0) + count });
    };

    if (isKnown(SOURCES, sent.from)) {
      if (isTooMany("visit", request.headers, MAX_VISITS_A_MINUTE)) return NextResponse.json({ success: false }, { status: 429 });
      add("visit", sent.from);
      add("device", /mobi/i.test(ua) ? "phone" : "computer");
      if (isFromSearch(sent.from) && Array.isArray(sent.pages) && sent.pages.length > 0) add("found", await pageName(sent.pages[0]));
    }
    if (Array.isArray(sent.pages)) for (const page of sent.pages.slice(0, MAX_PAGES)) add("page", await pageName(page));
    if (Array.isArray(sent.steps)) for (const step of new Set(sent.steps)) if (isKnown(STEPS, step)) add("step", step);
    for (const [name, count] of Object.entries(Object(sent.clicks))) {
      if (isKnown(CLICKS, name) && Number.isInteger(count) && (count as number) > 0) add("click", name, Math.min(count as number, MAX_CLICKS));
    }
    await addCounts(todayInIndia(), [...totals.values()]);
    return done;
  } catch (error) {
    console.error("Error counting a visit:", safeError(error));
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
