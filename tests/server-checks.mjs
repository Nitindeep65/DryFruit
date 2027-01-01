// Talks to the running test site the way a browser, a stranger and a thief would.
import { createHmac, createPublicKey, randomBytes, scryptSync } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";
import { jwtVerify } from "jose";
import { ADMIN, ALICE, RAZORPAY_SECRET, WEBHOOK_SECRET, createReport } from "./helpers.mjs";

/** Handlers that anyone may call. Every other one must refuse a stranger. */
const PUBLIC = new Set([
  "POST /api/admin/login",
  "GET /api/admin/session",
  "DELETE /api/admin/session",
  "GET /api/cms",
  "POST /api/count",
  "POST /api/coupons/check",
  "GET /api/pictures/1",
  "POST /api/events/track",
  "POST /api/orders/create",
  "GET /api/orders/track",
  "GET /api/orders/user",
  "GET /api/products",
  "GET /api/products/x",
  "POST /api/razorpay/create-order",
  "POST /api/razorpay/verify-payment",
  "POST /api/razorpay/check-payment",
  "POST /api/payments/webhook",
  "GET /api/recommendations",
]);

/**
 * `pool` is the database behind the site, or null when it stores files.
 * `apiDir` is the site's app/api folder.
 */
export async function runServerChecks({ name, base, services, pool, apiDir }) {
  const report = createReport(name);
  const { check } = report;

  async function call(url, { method = "GET", body, cookie, token, ip, headers } = {}) {
    const isForm = body instanceof FormData;
    const response = await fetch(base + url, {
      method,
      redirect: "manual",
      headers: {
        ...(body && !isForm && { "content-type": "application/json" }),
        ...(cookie && { cookie }),
        ...(token && { authorization: `Bearer ${token}` }),
        ...(ip && { "x-real-ip": ip }),
        ...headers,
      },
      body: isForm || !body ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(25_000),
    }).catch((error) => new Response(`no answer: ${error.message}`, { status: 599 }));
    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // A page, not data.
    }
    return { status: response.status, headers: response.headers, text, json };
  }
  const post = (url, body, options) => call(url, { method: "POST", body, ...options });
  /** The limits count by the minute of the clock. A burst over the change of the minute would be counted as two. */
  const inOneMinute = async () => {
    const left = 60_000 - (Date.now() % 60_000);
    if (left < 6000) await setTimeout(left + 50);
  };

  // ── Strangers cannot use admin routes ─────────────────────────────────────
  const inOneHour = Math.floor(Date.now() / 1000) + 3600;
  const signCookie = (expires, password) => {
    const payload = `${expires}.${randomBytes(16).toString("base64url")}`;
    const key = scryptSync(password, `valleynuts-admin:${ADMIN.email}`, 32);
    return `vn_admin=${payload}.${createHmac("sha256", key).update(payload).digest("base64url")}`;
  };
  const badCookies = {
    "no cookie": undefined,
    "the old kind of token": `adminToken=${Buffer.from(`${ADMIN.email}:1`).toString("base64")}`,
    "a made-up cookie": `vn_admin=${inOneHour}.abc.def`,
    "an expired cookie": signCookie(inOneHour - 7200, ADMIN.password),
    "a cookie for another password": signCookie(inOneHour, "admin123"),
  };
  const guarded = listHandlers(apiDir).filter((handler) => !PUBLIC.has(handler));
  check("finds the admin routes", guarded.length >= 30, `${guarded.length}`);
  await Promise.all(
    guarded.map(async (handler) => {
      const [method, url] = handler.split(" ");
      for (const [kind, cookie] of Object.entries(badCookies)) {
        const { status } = await call(url, { method, cookie, body: ["GET", "DELETE"].includes(method) ? undefined : {} });
        check(`${handler} refuses ${kind}`, status === 401, `${status}`);
      }
    })
  );
  check("site content is public", (await call("/api/cms?section=all")).status === 200);
  check("unpublished site content is not", (await call("/api/cms?section=all&admin=true")).status === 401);

  // ── Admin sign-in ─────────────────────────────────────────────────────────
  const oldDefault = await post("/api/admin/login", { email: "admin@valleynuts.shop", password: "admin123" });
  check("the old default password is refused", oldDefault.status === 401);

  const faraway = await post("/api/admin/login", ADMIN, { ip: "203.0.113.7" });
  check("the admin can sign in from any place", faraway.status === 200 && (await call("/admin/login", { ip: "203.0.113.7" })).status === 200, faraway.text);
  const login = await post("/api/admin/login", { ...ADMIN, email: ADMIN.email.toUpperCase() });
  const setCookie = login.headers.get("set-cookie") ?? "";
  const admin = { cookie: setCookie.split(";")[0] };
  check("the admin can sign in", login.status === 200, login.text);
  check("the cookie is protected", ["HttpOnly", "Secure", "SameSite=strict"].every((flag) => new RegExp(flag, "i").test(setCookie)));
  check("the answer does not contain the token", !login.text.includes("token"));
  check("the site knows the admin is signed in", (await call("/api/admin/session", admin)).json.signedIn === true);
  check("and a stranger is not", (await call("/api/admin/session")).json.signedIn === false);
  for (const page of ["orders/count", "customers", "settings", "content", "analytics"]) {
    const { status, json, text } = await call(`/api/admin/${page}`, admin);
    check(`the admin can read ${page}`, status === 200 && json.success, text);
  }

  // Every admin route that only reads must answer the owner, not just refuse strangers.
  const NEEDS_DATABASE = ["/api/debug/db-status", "/api/seed"];
  for (const url of guarded.flatMap((handler) => (handler.startsWith("GET ") ? [handler.slice(4)] : []))) {
    const { status, text } = await call(url === "/api/events/track" ? `${url}?sessionId=nobody` : url, admin);
    check(`the owner gets an answer from ${url}`, status === 200 || (status === 503 && !pool && NEEDS_DATABASE.includes(url)), `${status} ${text.slice(0, 200)}`);
  }
  for (const [old, now] of [["cms", "front-page"], ["content", "front-page"], ["init-db", "settings"]]) {
    const answer = await call(`/admin/${old}`, admin);
    check(`the old page /admin/${old} leads to the one that works`, answer.headers.get("location")?.endsWith(`/admin/${now}`) || answer.text.includes(`url=/admin/${now}`), `${answer.status} ${answer.headers.get("location")}`);
  }

  const change = (body) => call("/api/admin/settings", { method: "PUT", body, ...admin });
  const { rules } = (await call("/api/admin/settings", admin)).json;
  const extra = await change({ rules: { ...rules, adminPassword: "hacked-pass-1" } });
  check("settings keep only known fields", extra.status === 200 && !extra.text.includes("adminPassword") && !(await call("/api/admin/settings", admin)).text.includes("adminPassword"), extra.text);
  const badRules = await Promise.all([{ deliveryFee: -49 }, { codFee: "x" }, { email: "javascript:alert(1)" }, { phone: "<b>1</b>" }, { daysFrom: 9, daysUntil: 2 }].map((bad) => change({ rules: { ...rules, ...bad } })));
  const oneRule = await change({ rules: { giftWrapFee: 31 } });
  check("one setting can change without the others", JSON.stringify(oneRule.json.rules) === JSON.stringify({ ...rules, giftWrapFee: 31 }), oneRule.text);
  await change({ rules });
  check("a wrong setting is refused, with the reason", badRules.every(({ status, json }) => status === 400 && json.error.length > 10), badRules.map(({ text }) => text));
  check("and so is one that says nothing", (await change({})).status === 400 && (await change({ meantPrices: { a: "cheap" } })).status === 400);

  const code = `test_${"Ab9-".repeat(9)}`;
  const line = `<meta name="google-site-verification" content="${code}" />`;
  const saved = [await change({ googleCode: line }), await change({ googleCode: `${line.slice(0, 40)}"><script>alert(1)</script>` }), await change({ googleCode: "" })];
  check("the line from Google is taken, and nothing else", `${saved.map(({ status }) => status)}` === "200,400,400" && (await call("/api/admin/settings", admin)).json.googleCode === code, saved.map(({ text }) => text));
  await call("/"); // may still be the page from before
  check("and stands on the front page, where Google looks for it", (await call("/")).text.includes(`<meta name="google-site-verification" content="${code}"/>`) && !(await call("/shop")).text.includes("google-site-verification"));

  const form = new FormData();
  form.append("file", new File(["<script>1</script>"], "evil.html", { type: "image/png" }));
  const upload = await post("/api/upload", form, admin);
  check("an uploaded picture is never saved as a web page", /\.png$/.test(upload.json?.url ?? ""), upload.text);
  if (pool) {
    // The live site cannot write files, so pictures are in the database.
    const picture = await call(upload.json.url);
    check("it is shown as a picture, whatever is in it", picture.status === 200 && picture.headers.get("content-type") === "image/png" && picture.headers.get("x-content-type-options") === "nosniff", picture.headers.get("content-type"));
    check("a picture has one address only, so the cache cannot be avoided", (await call(`${upload.json.url}?a=1`)).status === 404);
    check("a picture nobody uploaded is not found", (await call("/api/pictures/00000000-0000-0000-0000-000000000000.png")).status === 404);
  }
  const page = new FormData();
  page.append("file", new File(["<script>1</script>"], "evil.png", { type: "text/html" }));
  check("a web page is not taken as a picture", (await post("/api/upload", page, admin)).status === 400);

  // ── Products: the API takes rupees and stores paise ───────────────────────
  const slug = `t-${randomBytes(4).toString("hex")}`;
  const variant = (price, weight = 250, inStock = true) => ({
    sku: `${slug}-${weight}`, weight, weightUnit: "g", grade: "premium", price, inStock,
  });
  const created = await post(
    "/api/products",
    { slug, name: "Test Nuts", category: "nuts", variants: [variant(50, 500, false), variant(1099), variant(300, 100)] },
    admin
  );
  check("the admin can add a product", created.status === 201, created.text);
  const { product } = (await call(`/api/products/${slug}`)).json;
  check("₹1099 is stored as 109900 paise", product.variants.some((v) => v.price === 109900), product.variants);
  const hindi = await post("/api/products", { name: "कश्मीरी अखरोट", category: "nuts", variants: [{ ...variant(50), sku: `${slug}-hi` }] }, admin);
  check("a name that gives no address is refused, because nobody could open or delete the product", hindi.status === 400, hindi.text);
  const free = await call(`/api/products/${slug}`, { method: "PUT", body: { variants: [{ ...variant(0) }] }, ...admin });
  check("a pack for ₹0 is refused and changes nothing", free.status === 400 && (await call(`/api/products/${slug}`)).json.product.variants.length === 3, free.text);

  // ── The shop says only what it can prove (.claude/rules/claims.md) ────────
  const unproven = /lab[- ]tested|lab report|FSSAI|GI[- ]tagged|export quality|\borganic\b|no preservatives|100% (natural|pure)|\d[\d,]*\+? happy customers|aggregateRating/i;
  const catalogue = (await call("/api/products?limit=50")).json.products.filter((p) => p.slug !== slug);
  const read = ["/", "/shop", "/gifting", "/why-us", "/nutrition", "/support", "/terms", "/reviews", ...catalogue.map((p) => `/product/${p.slug}`)];
  const claims = await Promise.all(read.map(async (url) => ({ url, found: unproven.exec((await call(url)).text)?.[0] })));
  check("no page claims a test, licence, rating or number that is not proven", claims.every(({ found }) => !found), claims.filter(({ found }) => found));

  // ── Pages built ahead of time follow the shop ─────────────────────────────
  const shows = async (url, rupees) => (await call(url)).text.replaceAll("<!-- -->", "").includes(`₹${rupees.toLocaleString("en-IN")}`);
  const partner = `${slug}-pair`;
  const pair = { slug: partner, name: "Test Pair", category: "nuts", pairsWith: [slug], variants: [{ ...variant(777), sku: partner }] };
  await post("/api/products", pair, admin);
  check("a new product has a page with its price", await shows(`/product/${partner}`, 777));
  await call(`/api/products/${partner}`, { method: "PUT", body: { variants: [{ ...variant(888), sku: partner }] }, ...admin });
  const stock = async (on) => {
    await call(`/api/products/${partner}`, { method: "PUT", body: { inStock: on, allPacksInStock: on }, ...admin });
    return (await call(`/api/products/${partner}`)).json.product.variants;
  };
  const [[soldOut], [backAgain]] = [await stock(false), await stock(true)];
  check("switching a product to sold out and back leaves its price alone", soldOut.inStock === false && backAgain.inStock === true && soldOut.price === 88800 && backAgain.price === 88800, { soldOut, backAgain });
  check("a changed price shows on the product page", (await shows(`/product/${partner}`, 888)) && !(await shows(`/product/${partner}`, 777)));

  const gift = `${slug}-gift`;
  // A price that is nowhere else on the page.
  await post("/api/products", { slug: gift, name: "Test Gift Box", category: "gift-boxes", variants: [{ ...variant(1234), sku: gift }] }, admin);
  check("a new gift box shows in rupees on the gift page", (await shows("/gifting", 1234)) && !(await shows("/gifting", 123400)));
  check("a new product is in the sitemap", (await call("/sitemap.xml")).text.includes(`/product/${partner}<`));

  // ── What search engines and AI answers read ───────────────────────────────
  const pictured = `${slug}-photo`;
  const photo = { slug: pictured, name: "Nuts & <Seeds>", description: "Fine </script> nuts", category: "nuts", images: ["/uploads/a.jpg"], variants: [{ ...variant(300), sku: `${pictured}-1` }, { ...variant(550), sku: `${pictured}-2`, weight: 500 }] };
  await post("/api/products", photo, admin);
  const textOf = async (url) => (await call(url)).text;
  const dataOf = (html) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(([, json]) => JSON.parse(json));
  const [nutsPage, siteMap, sitemapXml, feed, articleFeed, photoPage, blogPage] = await Promise.all(
    ["/shop/nuts", "/sitemap", "/sitemap.xml", "/feeds/google.xml", "/feeds/blog.xml", `/product/${pictured}`, "/blog"].map(textOf)
  );
  check("a group has its own page with products and prices", nutsPage.includes(`/product/${partner}`) && nutsPage.replaceAll("<!-- -->", "").includes("₹888"));
  // "Test Nuts" has its cheapest pack, ₹10 for 100 g, sold out.
  const compared = nutsPage.replaceAll("<!-- -->", "");
  check("the comparison names no sold-out pack as the cheapest", /₹50 \(sold out\)/.test(compared) && !/₹10 in the/.test(compared) && /₹300 in the/.test(compared));
  check("an unknown group has no page", (await call("/shop/no-such-group")).status === 404);
  check("the site map lists products, groups and articles", [`/product/${partner}`, "/shop/nuts", "/blog/what-gi-tag-means-for-walnuts", "/track"].every((url) => siteMap.includes(`href="${url}"`)));
  const calculator = await textOf("/dry-fruit-calculator?people=50&for=wedding");
  check("the calculator has its amounts in the page and is in both site maps", ["2.2 kg", "11 kg", "How much dry fruit do you need?"].every((words) => calculator.includes(words)) && siteMap.includes('href="/dry-fruit-calculator"') && sitemapXml.includes("/dry-fruit-calculator<") && /<link rel="canonical" href="[^"?]+\/dry-fruit-calculator"/.test(calculator));
  // The menu, the footer and the site map are all on this page.
  const onSale = new Set((await call("/api/products")).json.products.map(({ category }) => category));
  const linked = [["nuts", "/shop/nuts"], ["dried-fruits", "/shop/dried-fruits"], ["mixes", "/shop/honey-and-more"]].map(([category, page]) => [onSale.has(category), siteMap.includes(`href="${page}"`), siteMap.includes(`href="/shop?category=${category}"`)]);
  check("no page links to a group that holds nothing", linked.every(([sold, footer, menu]) => sold === footer && sold === menu), linked);
  const robots = (await call("/robots.txt")).text;
  check("search engines may see the uploaded pictures, but not the admin area", /Allow: \/api\/pictures\//.test(robots) && /Disallow: \/admin/.test(robots) && /Disallow: \/api\/\n/.test(robots), robots);
  check("the sitemap file lists the group pages and no private page", sitemapXml.includes("/shop/nuts<") && !/\/(checkout|account|admin)</.test(sitemapXml));
  const group = dataOf(photoPage).find((data) => data["@type"] === "ProductGroup");
  const offers = group?.hasVariant.map(({ offers: { price, url } }) => `${price} ${new URL(url).search}`);
  check("a product page names every pack with its price in rupees", `${offers}` === "300 ?pack=250g,550 ?pack=500g", offers);
  check("a text cannot break out of the page's data", !photoPage.includes("Fine </script>"));
  check("the way to the page is in its data", dataOf(photoPage).some((data) => data["@type"] === "BreadcrumbList" && data.itemListElement.length === 4));
  const entry = feed.split("<item>").find((item) => item.includes(`<g:id>${pictured}-2<`));
  check("the Google list has the right price and safe text", entry?.includes("<g:price>550.00 INR</g:price>") && entry.includes("Nuts &amp; &lt;Seeds&gt;, 500 g") && entry.includes("?pack=500g"), entry);
  check("and leaves out products without an uploaded photo", !feed.includes(`<g:id>${partner}<`));
  // Articles go online by themselves on their day, in Indian time, so what is right depends on today.
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
  const postsDir = path.join(import.meta.dirname, "../lib/blog/posts");
  const articles = readdirSync(postsDir).filter((name) => name !== "index.ts").map((name) => {
    const [, status] = /^  status: "(\w+)"/m.exec(readFileSync(path.join(postsDir, name), "utf8"));
    const [, day] = /^  published: "([\d-]+)"/m.exec(readFileSync(path.join(postsDir, name), "utf8"));
    return { name: name.replace(".ts", ""), online: status === "published" && day <= today };
  });
  const lists = { siteMap, sitemapXml, articleFeed, blogPage };
  const wrong = articles.flatMap(({ name, online }) => Object.entries(lists).filter(([, text]) => new RegExp(`/blog/${name}[<"\\\\]`).test(text) !== online).map(([list]) => `${name} ${list}`));
  check("each list has the articles that are online, and no draft or one that waits for its day", wrong.length === 0 && articles.some(({ online }) => online) && articles.some(({ online }) => !online), wrong);
  const pages = await Promise.all(articles.map(async ({ name, online }) => [name, (await call(`/blog/${name}`)).status, online]));
  check("nor has such an article a page", pages.every(([, status, online]) => status === (online ? 200 : 404)), pages);
  const hiddenPages = await Promise.all(["/checkout", "/account"].map(textOf));
  check("checkout and account ask search engines to leave them out", hiddenPages.every((text) => /<meta name="robots" content="noindex/.test(text)));
  const moved = await call("/product/kashmiri-almonds");
  // The database starts empty, so there is nothing to lead to.
  const leads = catalogue.some((p) => p.slug === "kashmiri-mamra-almonds") ? moved.headers.get("location")?.endsWith("/product/kashmiri-mamra-almonds") : moved.status === 404;
  check("another address of the same food leads to its page", leads, `${moved.status} ${moved.headers.get("location")}`);
  await call(`/api/products/${pictured}`, { method: "DELETE", ...admin }); // it has no real photo, and the home page would show it
  check("a food that is not sold has no page", (await call("/product/medjool-dates")).status === 404);

  const unsold = `${slug}-empty`;
  await post("/api/products", { slug: unsold, name: "No Packs", category: "nuts" }, admin);
  const hasNoPage = (await call(`/product/${unsold}`)).status === 404 && !(await call("/sitemap.xml")).text.includes(unsold);
  check("a product without a pack size has no page", hasNoPage);

  if (pool) {
    // A stock code can belong to one product only, so the database refuses this.
    const taken = await call(`/api/products/${partner}`, { method: "PUT", body: { variants: [{ ...variant(5), sku: gift }] }, ...admin });
    const twin = await post("/api/products", { slug: `${slug}-twin`, name: "Twin", category: "nuts", variants: [{ ...variant(5), sku: gift }] }, admin);
    const leftOver = await call(`/api/products/${slug}-twin`);
    check("a refused new product leaves nothing behind", twin.status === 500 && leftOver.status === 404, twin.text);
    const { product: kept } = (await call(`/api/products/${partner}`)).json;
    check("a refused product change keeps the old pack sizes", taken.status === 500 && kept.variants.length === 1 && kept.variants[0].price === 88800, kept);

    const { json } = await call(`/api/recommendations?type=frequently_bought_together&productSlug=${partner}&limit=3`);
    const row = json.recommendations.find((r) => r.slug === slug);
    check("a suggested product names a pack that is in stock", row?.variant_id > 0 && [`${slug}-250`, `${slug}-100`].includes(row.sku), json);
  }

  // ── Orders: the server decides the price ──────────────────────────────────
  const customer = {
    guestName: "Alice A",
    guestEmail: "Alice@Example.com",
    guestPhone: "+919876500001",
    shippingAddress: { line1: "SECRET STREET 9", line2: "NEAR X", city: "Pune", state: "Maharashtra", pincode: "411001" },
    paymentMethod: "razorpay",
  };
  const item = (weight, quantity = 1, extra = {}) => ({ productSlug: slug, sku: `${slug}-${weight}`, weight, weightUnit: "g", quantity, ...extra });
  /** Each order comes from another computer, because one may only send 30 a minute. */
  const placeOrder = (order, ip = `10.1.${randomBytes(1)[0]}.${randomBytes(1)[0]}`) => post("/api/orders/create", { ...customer, ...order }, { ip });

  /** `total` is the amount in rupees that the shopper saw. */
  async function accepts(what, total, order) {
    const { status, json, text } = await placeOrder({ ...order, expectedTotal: total });
    check(`accepts ${what}`, status === 200 && json.total === total * 100, text);
    return json;
  }
  async function refuses(what, status, order, code) {
    const answer = await placeOrder({ items: [item(250)], expectedTotal: 1099, ...order });
    check(`refuses ${what}`, answer.status === status && (!code || answer.json.code === code), `${answer.status} ${answer.text}`);
  }

  const order = await accepts("a plain order", 1099, { items: [item(250)] });
  await accepts("a small order, with shipping", 349, { items: [item(100)] });
  await accepts("a percentage coupon", 989, { items: [item(250)], couponCode: "valley10" });
  await accepts("a monthly order", 989, { items: [item(250, 1, { subscriptionInterval: "monthly" })] });
  await accepts("a cart saved before the SKU changed", 1099, { items: [{ ...item(250), sku: "SKU-9" }] });
  const giftOrder = await accepts("gift wrap, cash on delivery and a flat coupon", 1699 + 29 + 49 - 50, {
    items: [item(250), item(100, 2)],
    couponCode: "SAVE50",
    giftWrap: true,
    giftMessage: "PRIVATE NOTE",
    paymentMethod: "cod",
  });

  await refuses("a total of ₹1", 409, { expectedTotal: 1 }, "CART_CHANGED");
  await refuses("a price sent by the browser", 409, { items: [{ ...item(250), price: 1, total: 1 }], expectedTotal: 1 }, "CART_CHANGED");
  await refuses("an order without a total", 409, { expectedTotal: undefined });
  await refuses("a negative quantity", 400, { items: [item(250, -1)] });
  await refuses("half a pack", 400, { items: [item(250, 0.5)] });
  await refuses("a million packs", 400, { items: [item(250, 1e6)] });
  await refuses("an empty cart", 400, { items: [] });
  await refuses("a sold-out pack", 409, { items: [item(500)], expectedTotal: 99 }, "CART_CHANGED");
  await refuses("an unknown product", 409, { items: [{ ...item(250), productSlug: "nope" }] }, "CART_CHANGED");
  await refuses("an invented coupon", 400, { couponCode: "FREE100" });
  await refuses("a coupon named after a built-in", 400, { couponCode: "__proto__" });
  await refuses("a coupon below its minimum", 400, { items: [item(100)], couponCode: "VALLEY10", expectedTotal: 349 });
  await refuses("a wrong PIN code", 400, { shippingAddress: { ...customer.shippingAddress, pincode: "1" } });
  await refuses("a wrong email", 400, { guestEmail: "x" });
  await refuses("an unknown way to pay", 400, { paymentMethod: "free" });
  await inOneMinute();
  const flooded = await Promise.all(Array.from({ length: 35 }, () => placeOrder({ items: [] }, "198.51.100.30")));
  check("one computer cannot flood the shop with orders", flooded.filter(({ status }) => status === 429).length === 5, flooded.map(({ status }) => status));
  const guessing = await Promise.all(Array.from({ length: 25 }, (_, i) => placeOrder({ items: [item(250)], couponCode: `GUESS${i}`, expectedTotal: 0 }, "198.51.100.31")));
  check("nor find discount codes by ordering", guessing.filter(({ status }) => status === 429).length === 5 && (await post("/api/coupons/check", { code: "VALLEY10", subtotal: 1099 }, { ip: "198.51.100.31" })).status === 429, guessing.map(({ status }) => status));

  // ── Tracking shows no personal details ────────────────────────────────────
  const orderStatus = async (number) => (await call(`/api/orders/track?orderNumber=${number}`)).json.order;
  const tracked = await call(`/api/orders/track?orderNumber=${giftOrder.orderNumber.toLowerCase()}`);
  check("an order can be tracked", tracked.json?.order?.shippingAddress.city === "Pune" && tracked.json.order.items.length === 4, tracked.text);
  check("tracking hides personal details", !/SECRET|NEAR X|411001|alice|98765|PRIVATE/i.test(tracked.text), tracked.text);
  check("order numbers cannot be guessed", /^VN-[2-9A-Z]{10}$/.test(giftOrder.orderNumber), giftOrder.orderNumber);
  check("an unknown number is not found", (await call("/api/orders/track?orderNumber=VN-NOPE")).status === 404);

  // ── Order history belongs to one person ───────────────────────────────────
  const history = async (...token) => call("/api/orders/user", { token: await services.token(...token) });
  check("history needs a sign-in", (await call("/api/orders/user")).status === 401);
  check("an email in the address is not a sign-in", (await call("/api/orders/user?email=alice@example.com")).status === 401);

  const own = await history(ALICE);
  const ownOrder = own.json.orders?.find((o) => o.orderNumber === order.orderNumber);
  check("customers see their own orders", own.status === 200 && ownOrder?.total === 1099, own.text);
  const byPhone = await history({ phone_number: customer.guestPhone });
  check("also when they sign in by phone", byPhone.json.orders?.length >= 5, byPhone.text);

  const seesNothing = async (what, claims) => {
    const { status, json, text } = await history(claims);
    check(`${what} sees no orders`, status === 200 && json.orders.length === 0, text);
  };
  await seesNothing("another customer", { email: "bob@example.com", email_verified: true });
  await seesNothing("someone who has not confirmed the email", { ...ALICE, email_verified: false });
  check("a forged sign-in is refused", (await history(ALICE, { forged: true })).status === 401);
  check("a sign-in for another app is refused", (await history(ALICE, { project: "evil-app" })).status === 401);
  check("an expired sign-in is refused", (await history(ALICE, { issuedAt: 1, expires: 2 })).status === 401);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const issuer = { sub: "u", aud: "test-shop", iss: "https://securetoken.google.com/test-shop", iat: 1, exp: 9e9 };
  const unsigned = `${encode({ alg: "none" })}.${encode({ ...ALICE, ...issuer })}.`;
  check("an unsigned sign-in is refused", (await call("/api/orders/user", { token: unsigned })).status === 401);

  // ── Payments ──────────────────────────────────────────────────────────────
  const startPayment = ({ orderId, orderNumber }, extra) =>
    post("/api/razorpay/create-order", { internalOrderId: orderId, orderNumber, ...extra });
  const sign = (razorpayOrder, payment) => createHmac("sha256", RAZORPAY_SECRET).update(`${razorpayOrder}|${payment}`).digest("hex");
  const confirm = (razorpayOrder, payment, signature = sign(razorpayOrder, payment)) =>
    post("/api/razorpay/verify-payment", {
      razorpay_order_id: razorpayOrder,
      razorpay_payment_id: payment,
      razorpay_signature: signature,
    });
  const ship = (orderId) => call("/api/admin/orders", { method: "PATCH", body: { orderId, status: "shipped" }, ...admin });

  check("a payment needs the order number too", (await startPayment({ ...order, orderNumber: "VN-GUESS" })).status === 404);
  const started = await startPayment(order, { amount: 100 });
  const razorpayOrder = started.json.order_id;
  check("the amount to pay is ours, not the browser's", started.json.amount === 109900, started.text);
  check("trying again reuses the payment", (await startPayment(order)).json.order_id === razorpayOrder);

  const refusesPayment = async (what, payment, signature) =>
    check(`refuses ${what}`, (await confirm(razorpayOrder, payment.id, signature)).status === 400);
  await refusesPayment("a wrong signature", services.pay(razorpayOrder, 109900, "captured"), "00");
  await refusesPayment("a payment that is too small", services.pay(razorpayOrder, 100, "captured"));
  await refusesPayment("a payment for another order", services.pay("order_other", 109900, "captured"));
  await refusesPayment("a failed payment", services.pay(razorpayOrder, 109900, "failed"));
  await refusesPayment("a payment in dollars", services.pay(razorpayOrder, 109900, "captured", { currency: "USD" }));
  check("the order is still unpaid", (await orderStatus(order.orderNumber)).paymentStatus === "pending");

  const payment = services.pay(razorpayOrder, 109900, "authorized");
  const confirmed = await confirm(razorpayOrder, payment.id);
  check("a reserved payment is collected", confirmed.status === 200 && payment.status === "captured", confirmed.text);
  const paid = await orderStatus(order.orderNumber);
  check("the order is paid and being prepared", paid.paymentStatus === "completed" && paid.orderStatus === "processing", paid);
  check("a paid order cannot be paid twice", (await startPayment(order)).status === 409);

  await ship(order.orderId);
  await confirm(razorpayOrder, payment.id);
  check("a repeated confirmation keeps it shipped", (await orderStatus(order.orderNumber)).orderStatus === "shipped");
  check("a payment without an order is reported", (await confirm("order_zzz", "pay_z")).status === 500);

  const cod = (await placeOrder({ items: [item(250)], paymentMethod: "cod", expectedTotal: 1148 })).json;
  await ship(cod.orderId);
  const codPayment = (await startPayment(cod)).json.order_id;
  await confirm(codPayment, services.pay(codPayment, 114800, "captured").id);
  const codStatus = await orderStatus(cod.orderNumber);
  check("paying a shipped order online keeps it shipped", codStatus.orderStatus === "shipped" && codStatus.paymentStatus === "completed", codStatus);

  // ── When the browser never hears that the payment went through ────────────
  const askPayment = ({ orderId, orderNumber }) => post("/api/razorpay/check-payment", { internalOrderId: orderId, orderNumber });
  /** The site asks Razorpay once a second at most, so a new answer takes a second. */
  const checkPayment = async (order) => {
    await setTimeout(1100);
    return (await askPayment(order)).json;
  };
  const newKey = () => randomBytes(16).toString("hex");
  const plain = { items: [item(250)], expectedTotal: 1099 };
  const cash = { items: [item(250)], expectedTotal: 1148, paymentMethod: "cod" };
  const unpaidOrder = async () => {
    const key = newKey();
    const placed = (await placeOrder({ ...plain, key })).json;
    return { ...placed, key, razorpayOrder: (await startPayment(placed)).json.order_id };
  };
  const minutesAgo = (minutes) => ({ created_at: Math.floor(Date.now() / 1000) - minutes * 60 });
  const cancel = ({ orderId }) => call("/api/admin/orders", { method: "PATCH", body: { orderId, status: "cancelled" }, ...admin });
  const sync = () => post("/api/admin/sync-razorpay-orders", {}, admin);

  const findsLostPayment = async () => {
    const lost = await unpaidOrder();
    check("asking about a payment needs the order number", (await askPayment({ ...lost, orderNumber: "VN-GUESS" })).status === 404);
    check("nothing paid yet", (await checkPayment(lost)).status === "unpaid");
    services.pay(lost.razorpayOrder, 109900, "failed");
    services.pay(lost.razorpayOrder, 109900, "created", minutesAgo(11));
    check("a failed or expired payment does not count", (await checkPayment(lost)).status === "unpaid");
    const slow = services.pay(lost.razorpayOrder, 109900, "created");
    check("a payment that waits for the bank is recognised", (await checkPayment(lost)).status === "processing");
    services.settle(slow, "authorized");
    slow.captureFails = true;
    check("reserved money is not called unpaid when collecting it fails", (await checkPayment(lost)).status === "processing");
    slow.captureFails = false;
    const answers = await Promise.all([1, 2, 3].map(() => checkPayment(lost)));
    check("a payment is found without the browser's help", answers.every(({ status }) => status === "paid") && slow.status === "captured", answers);
    const found = await orderStatus(lost.orderNumber);
    check("and the order is paid", found.paymentStatus === "completed" && found.orderStatus === "processing", found);
    await ship(lost.orderId);
    check("asking again changes nothing", (await checkPayment(lost)).status === "paid" && (await orderStatus(lost.orderNumber)).orderStatus === "shipped");
  };

  const survivesHanging = async () => {
    const stuck = await unpaidOrder();
    services.hang(stuck.razorpayOrder);
    const key = newKey();
    const [asked, placed] = await Promise.all([askPayment(stuck), placeOrder({ ...cash, key, replaces: [stuck.key] })]);
    check("a Razorpay that does not answer ends in an error, in time", asked.status === 502 && placed.status === 500, `${asked.status} ${placed.text}`);
    const free = await placeOrder({ ...cash, key: newKey(), replaces: [key] });
    check("and leaves no order behind", free.json.success, free.text);
  };

  const asksRazorpayRarely = async () => {
    const busy = await unpaidOrder();
    const answers = await Promise.all(Array.from({ length: 40 }, () => askPayment(busy)));
    check("40 questions at once reach Razorpay a few times at most", answers.every(({ json }) => json.status === "unpaid") && services.timesAsked[busy.razorpayOrder] <= 3, services.timesAsked[busy.razorpayOrder]);

    const flooded = await unpaidOrder();
    const key = newKey();
    await Promise.all(Array.from({ length: 40 }, () => placeOrder({ ...plain, key, replaces: Array(5).fill(flooded.key) })));
    check("so do 40 orders that replace the same one", services.timesAsked[flooded.razorpayOrder] <= 5, services.timesAsked[flooded.razorpayOrder]);
  };

  const keepsOrders = async () => {
    const crowd = await Promise.all(Array.from({ length: 8 }, unpaidOrder));
    const kept = await Promise.all(crowd.map((one) => startPayment(one)));
    check("orders at the same moment are all kept, with their payment", kept.every(({ json }, i) => json.order_id && json.order_id === crowd[i].razorpayOrder), kept.map(({ json }) => json));
    const once = (await placeOrder(plain)).json;
    const clicks = await Promise.all(Array.from({ length: 5 }, () => startPayment(once)));
    check("clicking Pay five times at once starts one payment", new Set(clicks.map(({ json }) => json.order_id)).size === 1 && clicks[0].json.success, clicks.map(({ json }) => json));

    const key = newKey();
    const repeats = await Promise.all(Array.from({ length: 5 }, () => placeOrder({ ...cash, key })));
    check("the same order sent five times is one order", new Set(repeats.map(({ json }) => json.orderNumber)).size === 1 && repeats[0].json.success, repeats.map(({ json }) => json));
    const other = await placeOrder({ ...cash, key, guestEmail: "somebody.else@example.com" });
    check("an order key does not open somebody else's order", other.json.code === "ORDER_CLOSED" && !other.text.includes(repeats[0].json.orderNumber), other.text);
    check("an odd order key is refused", (await placeOrder({ ...cash, key: "1" })).status === 400);
  };

  const refusesWrongMoney = async () => {
    const wrong = await unpaidOrder();
    services.pay(wrong.razorpayOrder, 100, "captured");
    check("a wrong amount is a problem, not unpaid", (await checkPayment(wrong)).status === "problem" && (await orderStatus(wrong.orderNumber)).paymentStatus === "pending");
    const partly = await unpaidOrder();
    services.pay(partly.razorpayOrder, 109900, "captured", { amount_refunded: 109800 });
    check("so is money that was partly paid back", (await checkPayment(partly)).status === "problem" && (await orderStatus(partly.orderNumber)).paymentStatus === "pending");
  };

  const refusesCancelled = async () => {
    const cancelled = await unpaidOrder();
    await cancel(cancelled);
    const reserved = services.pay(cancelled.razorpayOrder, 109900, "authorized");
    check("a cancelled order cannot be paid any more", (await checkPayment(cancelled)).status === "closed");
    check("and its reserved money is not collected", reserved.status === "authorized");
    services.settle(reserved, "captured"); // Razorpay can be set up to collect by itself
    check("money that arrives anyway is a problem", (await checkPayment(cancelled)).status === "problem" && (await checkPayment(cancelled)).status === "problem");
    const seen = await orderStatus(cancelled.orderNumber);
    check("and the admin can see it", seen.orderStatus === "cancelled" && seen.paymentStatus === "completed", seen);
  };

  const survivesNewKeys = async () => {
    const old = await unpaidOrder();
    services.forget(old.razorpayOrder);
    check("an order from before a change of Razorpay keys does not block the customer", (await checkPayment(old)).status === "closed");
  };

  const replaces = async () => {
    const first = await unpaidOrder();
    first.payment = services.pay(first.razorpayOrder, 109900, "created", { unlisted: true });
    const cashKey = newKey();
    const second = await placeOrder({ ...cash, key: cashKey, replaces: [first.key] });
    check("a new order cancels the unpaid one it replaces", second.json.success && (await orderStatus(first.orderNumber)).orderStatus === "cancelled", second.text);
    const thief = await placeOrder({ ...plain, key: newKey(), replaces: [second.json.orderNumber, first.orderNumber] });
    check("an order number is not a key", thief.status === 400, thief.text);

    const third = await placeOrder({ ...plain, key: newKey(), replaces: [cashKey] });
    check("a cash order that is placed is never cancelled", third.json.earlier?.status === "placed" && (await orderStatus(second.json.orderNumber)).orderStatus === "pending", third.text);
    const packed = await unpaidOrder();
    await call("/api/admin/orders", { method: "PATCH", body: { orderId: packed.orderId, status: "processing" }, ...admin });
    const fourth = await placeOrder({ ...cash, key: newKey(), replaces: [packed.key] });
    check("nor is one that the shop is preparing", fourth.json.earlier?.status === "placed", fourth.text);

    const paid = await unpaidOrder();
    services.pay(paid.razorpayOrder, 109900, "captured");
    const again = await placeOrder({ ...cash, key: newKey(), replaces: [paid.key] });
    check("a paid order is not replaced", again.status === 409 && again.json.earlier?.status === "paid" && again.json.earlier.orderNumber === paid.orderNumber, again.text);
    const waiting = await unpaidOrder();
    services.pay(waiting.razorpayOrder, 109900, "created");
    const early = await placeOrder({ ...cash, key: newKey(), replaces: [waiting.key] });
    check("nor is one that waits for the bank", early.status === 409 && early.json.earlier?.status === "processing", early.text);
    return first;
  };

  const holdsPriceForThreeDays = async () => {
    const day = 24 * 60;
    const old = await unpaidOrder();
    const late = services.pay(old.razorpayOrder, 109900, "authorized", minutesAgo(-4 * day));
    check("money that comes four days later is not taken for the old price", (await checkPayment(old)).status === "closed" && late.status === "authorized" && (await orderStatus(old.orderNumber)).orderStatus === "cancelled");
    const inTime = await unpaidOrder();
    services.pay(inTime.razorpayOrder, 109900, "authorized", minutesAgo(-2 * day));
    check("two days later it is", (await checkPayment(inTime)).status === "paid");
    if (pool) {
      const forgotten = await unpaidOrder();
      await pool.query("update orders set created_at = now() - interval '4 days' where order_number = $1", [forgotten.orderNumber]);
      check("an old order cannot be paid any more", (await startPayment(forgotten)).status === 409 && (await orderStatus(forgotten.orderNumber)).orderStatus === "cancelled");
      const slowBank = await unpaidOrder();
      await pool.query("update orders set created_at = created_at - interval '3 days 1 minute' where order_number = $1", [slowBank.orderNumber]);
      const begun = services.pay(slowBank.razorpayOrder, 109900, "created", minutesAgo(5));
      check("one whose payment was begun in time waits for the bank", (await startPayment(slowBank)).status === 409 && (await orderStatus(slowBank.orderNumber)).orderStatus === "pending");
      services.settle(begun, "captured");
      check("and is paid when the bank answers", (await checkPayment(slowBank)).status === "paid" && (await orderStatus(slowBank.orderNumber)).orderStatus === "processing");
    }
  };

  // ── Razorpay tells the shop by itself, and the shop tells the owner ───────
  const webhook = (event, order, payment, signedWith = WEBHOOK_SECRET) => {
    const body = { event, payload: { payment: { entity: { id: payment?.id, order_id: order?.razorpayOrder, status: "captured", amount: 1 } } } };
    return post("/api/payments/webhook", body, { headers: { "x-razorpay-signature": createHmac("sha256", signedWith).update(JSON.stringify(body)).digest("hex") } });
  };
  const device = `https://fcm.googleapis.com/fcm/send/${pool ? "database" : "files"}`;
  const alerts = () => services.pushes.filter(([address]) => address === device);
  /** The message goes out after the answer to the shopper. */
  const alertsBecome = async (number) => {
    for (let i = 0; i < 20 && alerts().length < number; i++) await setTimeout(100);
    await setTimeout(200); // one too many would come now
    return alerts().length === number;
  };
  const alertsApi = (method, body) => call("/api/admin/alerts", { method, body, ...admin });

  const { publicKey } = (await alertsApi("GET")).json;
  const strangers = await Promise.all(["https://evil.example/x", "http://fcm.googleapis.com/x", "https://fcm.googleapis.com.evil.example/x", "https://a@fcm.googleapis.com/x", "http://169.254.169.254/", "", null].map((address) => alertsApi("POST", { device: address })));
  check("messages go to the browsers' own services only", strangers.every(({ status }) => status === 400), strangers.map(({ status }) => status));
  const added = await alertsApi("POST", { device });
  check("a device that asks for messages gets a first one", added.status === 200 && alerts().length === 1, added.text);
  const [, pushHeaders, pushBody] = alerts()[0] ?? [];
  const [, token, shownKey] = pushHeaders?.authorization.match(/^vapid t=(\S+), k=(\S+)$/) ?? [];
  const point = Buffer.from(publicKey, "base64url");
  const jwk = { kty: "EC", crv: "P-256", x: point.subarray(1, 33).toString("base64url"), y: point.subarray(33).toString("base64url") };
  const tokenSays = await jwtVerify(token, createPublicKey({ key: jwk, format: "jwk" }), { audience: "https://fcm.googleapis.com" }).then(({ payload }) => payload, (error) => ({ error: error.message }));
  check("signed with the key that the browser knows", shownKey === publicKey && /^https:/.test(tokenSays.sub) && tokenSays.exp - Date.now() / 1000 < 24 * 3600, tokenSays);
  check("and with nothing in it about anybody", pushBody === "" && pushHeaders.ttl === "86400", pushBody);
  check("the same key stays", (await alertsApi("GET")).json.publicKey === publicKey && (await alertsApi("POST", { device, onlyAsk: true })).json.isOn === true);
  check("the private half of it is shown nowhere", !/"d":/.test((await call("/api/admin/settings", admin)).text) && !/"d":/.test((await alertsApi("GET")).text));
  const lostDevice = await alertsApi("POST", { device: `${device}-gone` });
  check("a device that no longer listens is forgotten", lostDevice.status === 502 && (await alertsApi("POST", { device: `${device}-gone`, onlyAsk: true })).json.isOn === false, lostDevice.text);

  const paidAlone = await unpaidOrder();
  check("an unpaid order is no news for the owner", await alertsBecome(1));
  const forgery = [await webhook("payment.captured", paidAlone, null, "guess"), await webhook("payment.captured", paidAlone, null, RAZORPAY_SECRET), await post("/api/payments/webhook", {})];
  check("a message that Razorpay did not sign is refused", forgery.every(({ status }) => status === 400), forgery.map(({ status }) => status));
  const early = await webhook("payment.captured", paidAlone);
  check("a signed message alone does not make an order paid", early.status === 200 && (await orderStatus(paidAlone.orderNumber)).paymentStatus === "pending", early.text);
  const itsPayment = services.pay(paidAlone.razorpayOrder, 109900, "authorized");
  await setTimeout(1100);
  itsPayment.captureFails = true;
  const failedOnce = await webhook("payment.authorized", paidAlone, itsPayment);
  check("when taking the money fails, Razorpay is asked to tell us again", failedOnce.status === 500 && (await orderStatus(paidAlone.orderNumber)).paymentStatus === "pending", failedOnce.text);
  itsPayment.captureFails = false;
  const told = await Promise.all([1, 2, 3].map(() => webhook("payment.authorized", paidAlone, itsPayment)));
  const afterwards = await orderStatus(paidAlone.orderNumber);
  check("an order is paid without the shopper's browser", told.every(({ status }) => status === 200) && itsPayment.status === "captured" && afterwards.paymentStatus === "completed" && afterwards.orderStatus === "processing", { told: told.map(({ text }) => text), afterwards });
  check("the owner hears of it once, however often it is said", await alertsBecome(2), alerts().length);
  check("a payment for something else is left alone", (await webhook("payment.captured", { razorpayOrder: "order_elsewhere" })).json?.status === "ignored");
  services.settle(itsPayment, "refunded");
  await webhook("refund.processed", paidAlone, itsPayment);
  const givenBack = await orderStatus(paidAlone.orderNumber);
  check("money that went back is written down, and nobody packs the order", givenBack.paymentStatus === "refunded" && givenBack.orderStatus === "cancelled", givenBack);
  const inCashOnce = { ...cash, key: newKey() };
  await placeOrder(inCashOnce);
  await placeOrder(inCashOnce);
  check("a cash order is news at once, and only once", await alertsBecome(3), alerts().length);
  const manyAtOnce = await Promise.all(Array.from({ length: 12 }, () => placeOrder({ ...cash, key: newKey() })));
  await alertsBecome(12);
  check("a flood of orders does not ring for each", manyAtOnce.every(({ json }) => json.success) && alerts().length >= 6 && alerts().length <= 11, alerts().length);
  const otherDevice = `${device}-second`;
  await alertsApi("POST", { device: otherDevice });
  check("the owner sees that another device gets messages", (await alertsApi("POST", { device, onlyAsk: true })).json.others === 1);
  await alertsApi("DELETE", { allBut: device });
  const left = [(await alertsApi("POST", { device: otherDevice, onlyAsk: true })).json, (await alertsApi("POST", { device, onlyAsk: true })).json];
  check("and can switch it off from here", left[0].isOn === false && left[1].isOn === true && left[1].others === 0, left);
  await alertsApi("DELETE", { device });
  const soFar = alerts().length;
  await placeOrder({ ...cash, key: newKey() });
  check("a device that is switched off gets nothing more", await alertsBecome(soFar), alerts().length);

  const [replaced] = await Promise.all(
    [replaces, holdsPriceForThreeDays, findsLostPayment, survivesHanging, asksRazorpayRarely, keepsOrders, refusesWrongMoney, refusesCancelled, survivesNewKeys].map((checks) => checks())
  );

  const forgotten = await unpaidOrder();
  services.pay(forgotten.razorpayOrder, 109900, "captured");
  const late = replaced.payment;
  services.settle(late, "authorized"); // the bank answers after the customer chose cash
  const synced = await sync();
  check("the admin's Razorpay sync finds it too", synced.json.confirmedOrders?.includes(forgotten.orderNumber) && !synced.json.syncedOrders.length, synced.text);
  check("and marks the order as paid", (await orderStatus(forgotten.orderNumber)).paymentStatus === "completed");
  check("but does not collect late money for a replaced order", late.status === "authorized", late);
  services.settle(late, "captured"); // Razorpay can be set up to collect by itself
  await sync();
  const reminded = await sync();
  check("the sync keeps naming an order that needs a refund", reminded.json.problemOrders?.includes(replaced.orderNumber) && reminded.json.message.includes(replaced.orderNumber), reminded.text);
  services.settle(late, "refunded");
  const cleared = await sync();
  check("until the money is back", !cleared.json.problemOrders.includes(replaced.orderNumber) && (await orderStatus(replaced.orderNumber)).paymentStatus === "refunded", cleared.text);

  const link = services.paidByLink(forgotten.razorpayOrder, 45600, { city: "Pune" }, { email: "void@razorpay.com", contact: "+919812345678" });
  const imported = await sync();
  const [fromLink] = (await post("/api/admin/orders", { search: "Pune" }, admin)).json.orders.filter(({ total }) => total === 45600);
  check("a payment by a link becomes an order with what is really known, and nothing made up", imported.json.syncedOrders.length === 1 && fromLink.guestPhone === "+919812345678" && fromLink.guestEmail === null && fromLink.guestName === null && fromLink.shippingAddress.line1 === "" && fromLink.razorpayPaymentId === link.id && fromLink.paymentStatus === "completed", JSON.stringify(fromLink));
  check("only once, and no made-up person is a customer", (await sync()).json.syncedOrders.length === 0 && !/razorpay|0000000000|Unknown/i.test((await call("/api/admin/customers", admin)).text));
  await call(`/api/admin/orders?orderId=${fromLink.id}`, { method: "DELETE", ...admin });
  link.amount_refunded = link.amount;
  check("money that went back makes no order", (await sync()).json.syncedOrders.length === 0);
  link.amount_refunded = 0;
  const both = await Promise.all([sync(), sync()]);
  const twice = (await post("/api/admin/orders", { search: "Pune" }, admin)).json.orders.filter(({ total }) => total === 45600);
  check("two looks at the same moment make one order", twice.length === 1, both.map(({ text }) => text));
  await call(`/api/admin/orders?orderId=${twice[0].id}`, { method: "DELETE", ...admin });
  services.forget(link.order_id);

  const tooLarge = await startPayment({ orderId: 9999999999, orderNumber: "VN-X" });
  check("an impossible id says nothing about the database", tooLarge.status === 404 && !/select|query|order_number/i.test(tooLarge.text), tooLarge.text);

  // ── Events and suggestions ────────────────────────────────────────────────
  const track = (event) => post("/api/events/track", { sessionId: "s1", eventType: "add_to_cart", productSlug: slug, ...event });
  const event = await track({ userId: "firebase-uid", variantId: `variant-${product.variants[0].id}` });
  check("an event is saved", event.status === (pool ? 201 : 200), event.text);
  check("a huge event is refused", (await track({ metadata: { x: "y".repeat(5000) } })).status === 400);
  check("an odd quantity does no harm", (await track({ quantity: "9; drop" })).status < 300);
  check("trending works", (await call("/api/recommendations?type=trending&limit=4")).status === 200);
  for (const type of ["personalized", "reorder", "favorites"]) {
    const stranger = await call(`/api/recommendations?type=${type}&userId=1`);
    check(`${type} suggestions are private`, pool ? stranger.status === 401 : stranger.json.recommendations.length === 0, stranger.text);
    const signedIn = await call(`/api/recommendations?type=${type}`, { token: await services.token(ALICE) });
    check(`${type} suggestions work when signed in`, signedIn.status === 200, signedIn.text);
  }

  // ── Pages ─────────────────────────────────────────────────────────────────
  const loginPage = await call("/admin/login");
  check("the login page shows no password", loginPage.status === 200 && !loginPage.text.includes("admin123"));
  check("other sites cannot frame the shop", loginPage.headers.get("x-frame-options") === "SAMEORIGIN");
  check("browsers do not guess file types", loginPage.headers.get("x-content-type-options") === "nosniff");
  check("order files cannot be downloaded", (await call("/data/orders.json")).status === 404);

  if (pool) {
    // A saved product makes the site build its page again on the next visit.
    await call(`/api/products/${partner}`, { method: "PUT", body: { variants: [{ ...variant(888), sku: partner }] }, ...admin });
    const countOrders = async () => (await pool.query("select count(*) from orders")).rows[0].count;
    const before = await countOrders();
    await pool.query("alter table order_items rename to order_items_away");
    const failed = await placeOrder({ items: [item(250)], expectedTotal: 1099 });
    await pool.query("alter table order_items_away rename to order_items");
    await pool.query("alter table products rename to products_away");
    const duringFault = await call(`/product/${partner}`);
    await pool.query("alter table products_away rename to products");
    check("a database fault is not shown as a missing product", duringFault.status === 500, `${duringFault.status}`);
    check("and the product page comes back by itself", await shows(`/product/${partner}`, 888));

    check("a broken database does not look like a placed order", failed.status === 500, failed.text);
    check("and leaves no half-saved order", (await countOrders()) === before);
  }

  // ── What the owner changes in the admin area reaches every part of the shop ─
  const readUntil = async (url, isRight) => {
    let text = "";
    // The first visit after a change may still get the kept page.
    for (let i = 0; i < 20; i++) {
      text = (await call(url)).text.replaceAll("<!-- -->", "");
      if (isRight(text)) return true;
      await setTimeout(150);
    }
    return false;
  };
  const newRules = { ...rules, deliveryFee: 63, freeDeliveryFrom: 1200, codFee: 21, giftWrapFee: 37, daysFrom: 2, daysUntil: 4, email: "owner@example.com", phone: "+91 98765 43210", whatsapp: "+91 98765 43211" };
  check("new fees and contacts are saved", (await change({ rules: newRules })).status === 200);
  const pagesWithRules = ["/", "/shop", `/product/${partner}`, "/support", "/terms", "/gifting"];
  const oldRules = /.{40}(?:(?:of|below|over|above|from) ₹499|valleynuts@valleynuts).{20}/;
  const followed = await Promise.all(pagesWithRules.map((url) => readUntil(url, (text) => text.includes("₹1,200") && text.includes("owner@example.com") && !oldRules.test(text))));
  const wrongPages = await Promise.all(pagesWithRules.filter((_, index) => !followed[index]).map(async (url) => {
    const { text } = await call(url);
    return [url, text.includes("₹1,200"), text.includes("owner@example.com"), oldRules.exec(text)?.[0]];
  }));
  check("every page shows the new delivery fee and email", wrongPages.length === 0, wrongPages);
  check("and the phone and WhatsApp numbers", await readUntil("/support", (text) => text.includes("tel:+919876543210") && text.includes("https://wa.me/919876543211")));
  check("the delivery time follows too", await readUntil("/terms", (text) => text.includes("2–4 business days") && !text.includes("3–7 business days")));
  await accepts("an order with the new fees", 1099 + 63 + 21 + 37, { items: [item(250)], giftWrap: true, paymentMethod: "cod" });
  await refuses("an order at the old fee", 409, { expectedTotal: 1099 }, "CART_CHANGED");
  await change({ rules: { ...newRules, cashOnDelivery: false } });
  await refuses("cash when the owner does not take it", 409, { expectedTotal: 1099 + 63 + 21, paymentMethod: "cod" }, "CART_CHANGED");
  check("no page promises cash then", await readUntil("/", (text) => !/cash on delivery/i.test(text)));
  await change({ rules });
  check("the old values can come back", (await readUntil("/", (text) => text.includes("₹499"))) && (await readUntil("/terms", (text) => text.includes("₹499"))));

  // ── Discount codes ────────────────────────────────────────────────────────
  const { coupons } = (await call("/api/admin/settings", admin)).json;
  const tryCode = (code, subtotal = 1099, ip = "198.51.100.20") => post("/api/coupons/check", { code, subtotal }, { ip });
  const fresh = { code: "WINTER15", type: "percent", value: 15, minSubtotal: 500, lastDay: null, isOn: true };
  check("a code nobody made is refused", (await tryCode("winter15")).json.success === false);
  const changeCode = (code, part) => change({ coupon: { code, change: part } });
  check("a new code is saved", (await changeCode(null, fresh)).json.coupons?.length === coupons.length + 1);
  const known = await tryCode(" winter15 ");
  check("and works at once", known.json.coupon?.value === 15 && known.json.coupon.label === "15% off orders from ₹500", known.text);
  await accepts("the new code", 1099 - 165, { items: [item(250)], couponCode: "WINTER15" });
  check("the owner sees in how many orders it is", (await call("/api/admin/settings", admin)).json.used.WINTER15 === 1);
  await changeCode("WINTER15", { lastDay: "2020-01-01" });
  check("a code ends after its last day", /has ended/.test((await tryCode("WINTER15")).json.error));
  await refuses("a code that has ended", 400, { couponCode: "WINTER15", expectedTotal: 1099 - 165 }, "COUPON");
  await changeCode("WINTER15", { lastDay: null, value: 20 });
  const { coupons: switched } = (await changeCode("WINTER15", { isOn: false })).json;
  check("switching a code off keeps what another device changed", JSON.stringify(switched[0]) === JSON.stringify({ ...fresh, value: 20, isOn: false }) && switched.length === coupons.length + 1, switched);
  check("a code that is off looks like no code", (await tryCode("WINTER15")).text === (await tryCode("NOSUCHCODE")).text);
  const badCoupons = await Promise.all([["WINTER15", { value: 100 }], [null, fresh], ["WINTER15", { code: "<b>" }], ["WINTER15", { code: "VALLEY10" }], [null, {}], ["NOSUCHCODE", { isOn: true }]].map((bad) => changeCode(...bad)));
  check("a wrong code is not saved", badCoupons.every(({ status }) => status === 400) && (await call("/api/admin/settings", admin)).json.coupons.length === coupons.length + 1, badCoupons.map(({ text }) => text));
  await changeCode(null, { ...fresh, code: "ALLFREE", type: "flat", value: 10_000, minSubtotal: 0 });
  await refuses("an online order that costs nothing", 400, { couponCode: "ALLFREE", expectedTotal: 0 });
  await changeCode("ALLFREE", null);
  check("a deleted code is gone", (await changeCode("WINTER15", null)).json.coupons.length === coupons.length && (await tryCode("ALLFREE")).json.success === false);
  await inOneMinute();
  const guessedCodes = await Promise.all(Array.from({ length: 30 }, (_, i) => tryCode(`GUESS${i}`, 1099, "198.51.100.21")));
  check("codes cannot be found by trying many", guessedCodes.filter(({ status }) => status === 429).length === 10);

  // ── Prices that look wrong ────────────────────────────────────────────────
  const oddPrices = async () => (await call("/api/admin/analytics?days=7", admin)).json.data.todo.oddPrices;
  check("a price that looks wrong is on the owner's list", (await oddPrices()).includes("Test Nuts"), await oddPrices());
  await change({ meantPrices: { [`${slug}-500`]: 50, [`${slug}-250`]: 1099, [`${slug}-100`]: 300 } });
  check("and leaves it when the owner says that it is right", !(await oddPrices()).includes("Test Nuts"), await oddPrices());

  // ── Customers come from their orders ──────────────────────────────────────
  const { customers } = (await call("/api/admin/customers", admin)).json;
  const { orders: everyOrder } = (await post("/api/admin/orders", { limit: 500 }, admin)).json;
  const emails = new Set(everyOrder.map(({ guestEmail }) => guestEmail.toLowerCase()));
  const alice = customers.find(({ id }) => id === "alice@example.com");
  const alices = everyOrder.filter(({ guestEmail, orderStatus, paymentStatus, paymentMethod }) => guestEmail.toLowerCase() === "alice@example.com" && orderStatus !== "cancelled" && (paymentStatus === "completed" || (/cod/i.test(paymentMethod) && !["refunded", "failed"].includes(paymentStatus))));
  check("the customers are the people who ordered, once each", customers.length === emails.size && customers.every(({ id }) => emails.has(id)), customers.map(({ id }) => id));
  check("with what they really bought", alice.totalOrders === alices.length && alice.totalSpent === alices.reduce((sum, { total }) => sum + total, 0) / 100 && alice.city === "Pune", { alice, orders: alices.length });

  // ── Who found the shop by themselves, and ordered ─────────────────────────
  const bySource = async () => Object.fromEntries((await call("/api/admin/analytics?days=7", admin)).json.data.sales.sources.map(({ source, orders }) => [source, orders]));
  const earlier = await bySource();
  const inCash = { items: [item(250)], paymentMethod: "cod" };
  await accepts("an order after a Google search", 1099 + 49, { ...inCash, cameFrom: "google" });
  await accepts("an order with a made-up origin", 1099 + 49, { ...inCash, cameFrom: "constructor" });
  await accepts("an order whose origin is no word", 1099 + 49, { ...inCash, cameFrom: { $gt: "" } });
  const later = await bySource();
  check("an order is counted under the way its visit began", later.google === (earlier.google ?? 0) + 1 && later.null === (earlier.null ?? 0) + 2 && !Object.hasOwn(later, "constructor"), later);

  // ── Festivals ─────────────────────────────────────────────────────────────
  const setFestival = (body) => call("/api/admin/festivals", { method: "PUT", body, ...admin });
  const home = async () => (await call("/")).text;
  // The first visit after a change may still get the kept page.
  const homeShows = async (text, wanted = true) => {
    for (let i = 0; i < 20; i++) {
      if ((await home()).includes(text) === wanted) return true;
      await setTimeout(150);
    }
    return false;
  };
  check("an unknown festival is refused", (await setFestival({ id: "nope", choice: "on" })).status === 400);
  check("so is an unknown choice", (await setFestival({ id: "holi", choice: "maybe" })).status === 400);
  check("a festival can be switched on outside its dates", (await setFestival({ id: "herath", choice: "on" })).json.success && (await homeShows("Walnuts for Herath")));
  const terms = (await call("/terms")).text;
  check("its greeting stands on other pages too", terms.includes("Herath Mubarak"));
  check("and its garland hangs there", terms.includes('data-festival="herath"') && terms.includes("herath-trim.webp"));
  const second = await setFestival({ id: "holi", choice: "on" });
  check("switching on another one takes its place", second.json.switches.choices.herath === undefined && (await homeShows("gujiya inside")) && (await homeShows("Walnuts for Herath", false)));
  check("all festivals can be switched off at once", (await setFestival({ allOff: true })).json.success && (await homeShows("Walnuts and almonds from the Kashmir valley")));
  const front = await change({ front: { title: "Almonds for the <b>cold</b> days", second: "", buttonTo: "/dry-fruit-calculator", strip: "We send again from Monday", unknown: "x" } });
  check("the owner writes the top of the front page", front.status === 200 && front.json.front.button === "Shop dry fruits" && !("unknown" in front.json.front) && (await homeShows("Almonds for the &lt;b&gt;cold&lt;/b&gt; days")), front.text);
  const written = (await home()).split("</h1>")[1].slice(0, 1500);
  check("with the buttons as they were chosen", written.includes('href="/dry-fruit-calculator"') && !written.includes("Send a gift"), written.slice(0, 600));
  check("and the line above the menu of every page", (await call("/terms")).text.includes("We send again from Monday"));
  const badFront = await Promise.all([{ title: " " }, { title: "x".repeat(61) }, { text: "a\nb" }, { buttonTo: "https://example.com" }, { buttonTo: "javascript:alert(1)" }, { strip: 5 }].map((bad) => change({ front: bad })));
  check("words that do not fit and links that lead away are refused", badFront.every(({ status, json }) => status === 400 && json.error.length > 5) && (await call("/api/admin/settings", admin)).json.front.title.startsWith("Almonds for"), badFront.map(({ text }) => text));
  check("the first words can come back", (await change({ front: null })).status === 200 && (await homeShows("Walnuts and almonds from the Kashmir valley")) && (await homeShows("We send again from Monday", false)));
  const kept = await call("/api/admin/festivals", admin);
  check("the switches are remembered", kept.json.switches.allOff === true && kept.json.switches.choices.holi === "on", kept.text);
  check("they are not listed as a text of the shop", !(await call("/api/cms?admin=true", admin)).text.includes("festival-switches"));
  const words = { title: "Colours and kahwa", dates: { from: "2027-03-15", until: "2027-03-24", day: "2027-03-23" } };
  check("the owner can change the dates and words of a festival", (await setFestival({ id: "holi", change: words })).json.success);
  await setFestival({ allOff: false });
  const preview = (await call("/festival-preview/holi", admin)).text;
  check("and the shop uses them", (await homeShows("Colours and kahwa")) && preview.includes("Colours and kahwa"));
  const other = (await call("/festival-preview/onam", admin)).text;
  check("a preview wears the dress of its own festival", preview.includes('data-festival="holi"') && other.includes('data-festival="onam"') && !other.includes('data-festival="holi"'));
  check("nobody else can look at a festival before it is shown", (await call("/festival-preview/holi")).status === 404);
  const badChanges = await Promise.all([{ title: "x".repeat(41) }, { dates: { from: "2027-03-20", until: "2027-03-01" } }, { dates: { from: "x", until: "y" } }, "text", []].map((change) => setFestival({ id: "holi", change })));
  check("wrong dates and words are refused", badChanges.every(({ status }) => status === 400), badChanges.map(({ text }) => text));
  const original = await setFestival({ id: "holi", change: null });
  check("the original can come back", !("holi" in original.json.switches.changes) && (await homeShows("gujiya inside")), original.text);
  await setFestival({ id: "holi", choice: "date" });
  check("a festival can go back to its dates", Object.keys((await setFestival({ allOff: false })).json.switches.choices).length === 0);

  // ── The owner's orders and figures ────────────────────────────────────────
  const orders = async (query) => (await post("/api/admin/orders", query, admin)).json;
  const all = await orders({});
  const stages = await Promise.all(["new", "processing", "shipped", "delivered", "unpaid", "cancelled"].map(async (stage) => ({ stage, list: await orders({ stage }) })));
  check("every order is in one list only", stages.reduce((sum, { list }) => sum + list.orders.length, 0) === Object.values(all.counts).reduce((sum, count) => sum + count, 0) && stages.every(({ stage, list }) => list.orders.length === all.counts[stage]), all.counts);
  check("a cash order waits to be packed, an online one without money does not", stages[0].list.orders.some(({ paymentMethod }) => /cod/i.test(paymentMethod)) && stages[4].list.orders.every(({ paymentMethod, paymentStatus }) => !/cod/i.test(paymentMethod) && paymentStatus !== "completed"));
  check("orders are found by city and by phone", (await orders({ search: "pUNe" })).orders.length > 0 && (await orders({ search: "98765 00001" })).orders.length > 0 && (await orders({ search: "Nowhere" })).orders.length === 0);
  const older = await orders({ offset: 2 });
  check("older orders follow without a gap", all.orders.length > 3 && older.orders[0].id === all.orders[2].id && (await orders({ limit: 1e9, offset: -5, stage: "x" })).orders.length === Object.values(all.counts).reduce((sum, count) => sum + count, 0));
  const [{ id: anOrder }] = all.orders;
  const patch = (body) => call("/api/admin/orders", { method: "PATCH", body, ...admin });
  check("a made-up state is refused", (await patch({ orderId: anOrder, status: "lost" })).status === 400);
  const [{ id: toSend, orderNumber: itsNumber }] = stages[0].list.orders;
  const parcel = { courierName: "Delhivery", trackingNumber: "1490-12345678" };
  await patch({ orderId: toSend, status: "shipped", parcel });
  const onItsWay = (await call(`/api/orders/track?orderNumber=${itsNumber}`)).json.order;
  check("the customer sees which courier has the parcel, and its number", onItsWay.orderStatus === "shipped" && onItsWay.courierPartner === "Delhivery" && onItsWay.trackingNumber === "1490-12345678", onItsWay);
  check("the next parcel starts with the same courier", (await orders({})).usualCourier === "Delhivery");
  const badParcels = await Promise.all([{ courierName: "<b>", trackingNumber: "12345" }, { courierName: "DTDC", trackingNumber: "1" }, { courierName: "DTDC" }, "text"].map((bad) => patch({ orderId: toSend, parcel: bad })));
  check("an odd parcel is refused", badParcels.every(({ status }) => status === 400), badParcels.map(({ text }) => text));
  await patch({ orderId: toSend, status: "processing" });
  check("changing the state keeps the number", (await call(`/api/orders/track?orderNumber=${itsNumber}`)).json.order.trackingNumber === "1490-12345678");
  await patch({ orderId: toSend, status: "pending", parcel: { courierName: null, trackingNumber: null } });
  check("a wrong number can be taken off", (await call(`/api/orders/track?orderNumber=${itsNumber}`)).json.order.trackingNumber === null);
  check("an order that does not exist cannot be changed", (await patch({ orderId: 99999999, status: "shipped" })).status === 404 && (await patch({ orderId: "1", status: "shipped" })).status === 400);
  const waiting = (await call("/api/admin/orders/count", admin)).json;
  check("the menu shows how many orders wait", waiting.success && waiting.counts.new === all.counts.new, waiting);

  const figures = async () => (await call("/api/admin/analytics?days=7", admin)).json.data;
  const count = (body, more = {}) => post("/api/count", body, { ip: "198.51.100.1", ...more });
  const phone = { headers: { "user-agent": "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36" } };
  const before = await figures();
  const visit = { from: "google", pages: ["/", `/product/${slug}`, "/secret/alice@example.com"], steps: ["product", "product"], clicks: { product: 2, hacked: 5, pay: -1, search: "many" } };
  const counted = await Promise.all([count(visit, phone), count(visit)]);
  // None of these may change a number.
  await Promise.all([
    count(visit, { headers: { "user-agent": "Googlebot/2.1 (+http://www.google.com/bot.html)" } }),
    count(visit, { headers: { "sec-fetch-site": "cross-site" } }),
    count(visit, admin),
    count({ from: "constructor", pages: "x", steps: [["cart"]], clicks: null }),
  ]);
  const after = await figures();
  const more = (list) => Object.fromEntries(after.traffic[list].map(({ name, count: now }) => [name, now - (before.traffic[list].find((row) => row.name === name)?.count ?? 0)]).filter(([, added]) => added));
  check("visits and clicks are counted", counted.every(({ status }) => status === 204) && after.traffic.visits.now === before.traffic.visits.now + 2 && after.traffic.clicks.now === before.traffic.clicks.now + 4, after.traffic.today);
  check("the page that a search led to is noted", more("found")["/"] === 2, more("found"));
  check("under names the shop knows, and never an address somebody made up", JSON.stringify([more("sources"), more("clickList")]) === '[{"google":2},{"product":4}]' && more("pages").other === 2 && !JSON.stringify(after).includes("secret"), more("pages"));
  check("phones and computers are told apart", more("devices").phone === 1 && more("devices").computer === 1, more("devices"));
  check("a step counts once for each visit", after.traffic.steps.product === before.traffic.steps.product + 2, after.traffic.steps);
  check("too long a message is refused", (await count({ pages: ["x".repeat(5000)] })).status === 413);
  await inOneMinute();
  const flood = [];
  for (let i = 0; i < 3; i++) flood.push(...(await Promise.all(Array.from({ length: 80 }, () => count({}, { ip: "198.51.100.2" })))));
  check("one computer cannot flood the figures", flood.some(({ status }) => status === 429));
  const manyVisits = await Promise.all(Array.from({ length: 40 }, () => count({ from: "google" }, { ip: "198.51.100.3" })));
  check("nor make up many visits", manyVisits.filter(({ status }) => status === 204).length === 30);
  const events = await Promise.all(Array.from({ length: 70 }, () => post("/api/events/track", {}, { ip: "198.51.100.4" })));
  check("nor fill the database with events", events.filter(({ status }) => status === 429).length === 10);
  check("the sales are those of the orders list", after.sales.orders.now > 0 && after.sales.perDay.length === 7 && after.sales.cities[0]?.city === "Pune" && after.todo.toPack === all.counts.new + all.counts.processing, after.sales);
  if (pool) {
    const { rows } = await pool.query("select kind, name from counters where kind = 'sign-in'");
    check("the tries to sign in are kept without the address", !JSON.stringify(rows).includes("203.0.113"), rows);
  }

  // ── Signing out and guessing passwords ────────────────────────────────────
  // The one without a pack size stays: the browser checks show that the shop copes with it.
  for (const each of [slug, partner, gift]) await call(`/api/products/${each}`, { method: "DELETE", ...admin });
  const signOut = await call("/api/admin/session", { method: "DELETE", ...admin });
  check("signing out removes the cookie", /vn_admin=;/.test(signOut.headers.get("set-cookie") ?? ""));

  const guess = (ip, i) => post("/api/admin/login", { email: ADMIN.email, password: `guess${i}` }, { ip });
  // 100, because macOS queues at most 128 new connections and drops the rest.
  const guesses = await Promise.all(Array.from({ length: 100 }, (_, i) => guess("10.0.0.8", i)));
  const tried = guesses.filter((g) => g.status === 401).length;
  check("of 100 guesses at once, only 10 are tried", tried === 10 && guesses.filter((g) => g.status === 429).length === 90, `${tried}`);
  let last;
  for (let i = 0; i < 11; i++) last = await guess("10.0.0.9", i);
  check("the 11th guess in a row is refused", last.status === 429, `${last.status}`);
  if (pool) {
    const { rows } = await pool.query("select name, count from counters where kind = 'sign-in' order by count desc");
    check("the guesses are counted in the database too, for all copies of the site", rows.length === 2 && rows[0].count === 10 && !/10\.0\.0/.test(JSON.stringify(rows)), rows);
  }

  return report;
}

/** Every handler under app/api as "METHOD /url", with example values for [slug] and [id]. */
function listHandlers(apiDir) {
  return readdirSync(apiDir, { recursive: true })
    .filter((file) => path.basename(file) === "route.ts")
    .flatMap((file) => {
      const url = `/api/${path.dirname(file).split(path.sep).join("/")}`.replace("[slug]", "x").replace("[id]", "1");
      const code = readFileSync(path.join(apiDir, file), "utf8");
      return [...code.matchAll(/^export async function (GET|POST|PUT|PATCH|DELETE)\(/gm)].map(([, method]) => `${method} ${url}`);
    });
}
