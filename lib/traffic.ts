import { SHOP_GROUPS } from "./shop-facts";

/**
 * What the shop counts about its visitors, and the words for it in the admin area.
 *
 * Only totals per day are kept ("30 December, front page: 41"). Nothing says who: no name,
 * no address, no cookie and no number that belongs to a person or a device. An order also
 * keeps how its visit began, as one word such as "google". A name that is
 * not listed here is not counted, so nobody can fill the shop's storage with nonsense.
 */
export const SOURCES = {
  google: "Google",
  search: "Other search engines",
  ai: "AI assistants, such as ChatGPT",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  facebook: "Facebook",
  youtube: "YouTube",
  email: "Email",
  other: "Other websites",
  direct: "Address typed, or a link from an app",
} as const;
export type Source = keyof typeof SOURCES;

/** The same sources in three groups: who found the shop without anybody showing it to them, and who followed a link. */
export const WAYS: { key: string; label: string; text: string; sources: Source[] }[] = [
  { key: "search", label: "Found you in a search", text: "Google, other search engines and AI assistants", sources: ["google", "search", "ai"] },
  { key: "direct", label: "Came straight to you", text: "Typed the address, or a link from an app that does not say which", sources: ["direct"] },
  { key: "link", label: "Pressed a link somewhere", text: "Other websites, WhatsApp, Instagram, Facebook, YouTube or an email", sources: ["whatsapp", "instagram", "facebook", "youtube", "email", "other"] },
];
export const isFromSearch = (source: Source) => WAYS[0].sources.includes(source);

export const DEVICES = { phone: "Phone", computer: "Computer or tablet" } as const;

export const CLICKS = {
  "add-to-cart": "Add to cart",
  "buy-now": "Buy now",
  cart: "Open the cart",
  checkout: "Go to checkout",
  pay: "Pay or place the order",
  product: "A product",
  shop: "The shop and its groups",
  gifts: "Gift boxes",
  search: "Search",
  articles: "Articles and guides",
  contact: "Email, phone or WhatsApp",
  account: "Sign in and account",
  other: "Everything else, such as menus and filters",
} as const;
export type Click = keyof typeof CLICKS;

/** How far a visit got. Each is counted once per visit. */
export const STEPS = { product: "Looked at a product", cart: "Put something in the cart", checkout: "Opened the checkout" } as const;
export type Step = keyof typeof STEPS;

/** Pages with a name of their own. Products and articles come on top, by their address. */
export const PAGES: Record<string, string> = {
  "/": "Front page",
  "/shop": "Shop, all products",
  ...Object.fromEntries(SHOP_GROUPS.map(({ page, label }) => [page, `Shop: ${label}`])),
  "/gifting": "Gift boxes",
  "/checkout": "Checkout",
  "/account": "Account",
  "/track": "Track an order",
  "/blog": "Blog",
  "/nutrition": "Nutrition guide",
  "/dry-fruit-calculator": "Dry fruit calculator",
  "/why-us": "Our story",
  "/reviews": "Reviews",
  "/support": "Help and contact",
  "/terms": "Terms and privacy",
  "/sitemap": "Site map",
};
export const OTHER_PAGE = "other";

/** Tried from top to bottom, on the `utm_source` of a link or else on the site it was on. */
const HINTS: [Source, RegExp][] = [
  ["ai", /chatgpt|openai|perplexity|gemini|claude|copilot/],
  ["email", /mail|android\.gm\b|newsletter/],
  ["google", /google/],
  ["whatsapp", /whatsapp|^wa(\.me)?$/],
  ["instagram", /instagram|^ig$/],
  ["facebook", /facebook|messenger|^fb(\.|$)/],
  ["youtube", /youtu\.?be|^yt$/],
  ["search", /bing\.|^bing$|duckduckgo|yahoo|ecosia|search\.brave|yandex/],
];
/** Places that send a shopper back to us after signing in or paying. That is not a new visit. */
const COMING_BACK = /^accounts\.google\.com$|\.firebaseapp\.com$|(^|\.)razorpay\.com$/;

/** Empty when there is no page before this one. `android-app://com.google.android.gm` has a host too. */
function hostOf(address: string) {
  try {
    return new URL(address).hostname.toLowerCase();
  } catch {
    return "";
  }
}

/**
 * Where a visit came from, or null when the shopper was here already. `referrer` is the page with
 * the link and `address` is ours. Only the answer leaves the browser, never the other page's address.
 */
export function sourceOfVisit(referrer: string, address: string): Source | null {
  const here = new URL(address);
  const from = hostOf(referrer);
  if (from === here.hostname || COMING_BACK.test(from)) return null;
  const tag = here.searchParams.get("utm_source")?.trim().toLowerCase();
  const hint = tag || from;
  if (!hint) return "direct";
  return HINTS.find(([, looksLike]) => looksLike.test(hint))?.[0] ?? "other";
}

/** What a pressed link or button is for. `mark` is its own `data-count`, for buttons whose address says nothing. */
export function clickOn({ mark, href, path }: { mark?: string; href?: string | null; path: string }): Click {
  if (mark && Object.hasOwn(CLICKS, mark)) return mark as Click;
  if (!href) return "other";
  if (/^(mailto|tel):|wa\.me|whatsapp/.test(href)) return "contact";
  const [to] = href.split(/[?#]/);
  // A link within the page that is open, such as "Skip to the page", leads nowhere new.
  if (!to || (to === path && href.includes("#"))) return "other";
  if (to.startsWith("/product/")) return "product";
  if (to === "/shop" || to.startsWith("/shop/")) return "shop";
  if (to === "/gifting") return "gifts";
  if (to === "/checkout") return "checkout";
  if (to === "/blog" || to.startsWith("/blog/") || to === "/nutrition" || to === "/dry-fruit-calculator") return "articles";
  if (to === "/support") return "contact";
  if (to === "/account") return "account";
  return "other";
}

/** The steps that opening this page takes. */
export function stepsOf(path: string): Step[] {
  if (path.startsWith("/product/")) return ["product"];
  return path === "/checkout" ? ["cart", "checkout"] : [];
}

/** What the browser sends. Everything in it is checked again on the server. */
export type Counted = {
  /** Only with the first message of a visit. */
  from?: Source;
  pages: string[];
  steps: Step[];
  clicks: Partial<Record<Click, number>>;
};
