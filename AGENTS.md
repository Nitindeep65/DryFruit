<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ValleyNuts

Kashmiri dry-fruit store: a customer storefront in `app/(website)`, an admin panel in `app/admin`, and route handlers in `app/api`. Next.js 16 App Router, React 19, strict TypeScript, Tailwind v4 (theme tokens live in `app/globals.css`, there is no Tailwind config file), shadcn components built on `@base-ui/react`, zustand, Drizzle on Neon, Firebase Auth, Razorpay.

## Commands

- `npm run dev -- -p 3100` starts the site.
- `npx tsc --noEmit` type-checks. `npm run lint` lints. `npm run build` builds.
- `npm run audit:screens` measures pages at eight screen sizes in the installed Chrome. The site must be running. Options are at the top of `scripts/responsive-audit.mjs`.
- `npm run check:safety` takes about a second. It finds unguarded API routes, exposed customer files, and keys in the code.

- `npm test` takes under a minute. It builds a copy of the site in a temporary folder with stand-ins for Razorpay, Google, Neon and the phone messages, then checks prices, the server (file and database storage) and the shop in Chrome. It never uses your keys or data. When you add a route, order rule or checkout step, add a check in `tests/`.

## How work is done here

`.claude/rules/owner-approval.md` lists what needs the owner's yes. Nothing is committed, pushed or deployed without it.

Small fixes are done directly. For a feature, or anything with money, sign-in or customer data, use the `team` skill, which picks from these agents in `.claude/agents/`:

| Agent | Job | Edits files |
| --- | --- | --- |
| `researcher` | finds facts and options, with sources | no |
| `figma-designer` | reads and creates Figma designs | in Figma only |
| `ui-ux-expert` | designs and builds what people see | yes |
| `logic-engineer` | builds prices, orders, payments, data and APIs | yes |
| `code-reviewer` | finds bugs in a change | no |
| `security-reviewer` | finds ways to steal data, money or access | no |
| `site-flow-reviewer` | checks the whole shop works together | no |
| `screen-auditor` | measures pages on eight screen sizes | no |
| `seo-researcher` | finds what shoppers ask and why a page is or is not found | no |
| `blog-writer` | writes one sourced article per question | in `lib/blog/posts` |
| `marketing-planner` | plans and drafts free marketing; never sends | in `marketing/` |

The `festival` skill makes or changes a festival on the site, the `blog` skill takes an article from question to draft, the `marketing` skill prepares the day's or week's free marketing. What may be said to customers is in `.claude/rules/claims.md`.

## Where things are

- A page's own parts sit next to it (`checkout/`, `account/`, `shop/`, `product/[slug]/`). Parts used by several pages are in `components/`; the building blocks of the shop's look (page width, headings, product picture, stepper, search) are in `components/site/`.
- **What the owner sets** at `/admin/settings` (fees, delivery days, cash, gift wrap, email, phone, WhatsApp, discount codes) is described in `lib/shop-rules.ts` and `lib/coupons.ts` and kept by `lib/persistence/settings.ts`. The page sends only what was changed and the server adds it to what is saved, so an old open page cannot bring back old values. The values in the code count only until something is saved, so never write a fee, a day or a contact into a page: use `rulesForKeptPage()` on the server, `useShopRules()` or `useDeliveryTexts()` in the browser, and `deliveryTexts()` for the words. What the shop is, which no page changes, is in `lib/shop-facts.ts`. Prices and pack sizes are written with `lib/format.ts`, and blog articles are files in `lib/blog/posts/`. Change them there, not in a page.
- **Search engines and AI answers.** Every page's data for them comes from `lib/structured-data.ts`, `components/site/json-ld.tsx` and `Breadcrumbs`. `/shop/nuts` and the other group pages take products and titles from the shop and their advice from `app/(website)/shop/[group]/guides.ts`. `/sitemap` is for people, `app/sitemap.ts` for search engines, `/feeds/google.xml` for Google Shopping and `/feeds/blog.xml` for new articles. A new page belongs in both site maps. What the owner has to do is in `marketing/get-listed.md`.
- **The landing page** is `components/home/home-page.tsx`, one file per part. `lib/journey.ts` decides where the product signs stand in the landscape of `journey-scene.tsx`, by the words in a product's origin. The menu and the footer show only groups that hold something (`lib/groups-on-sale.ts`). Its rules are in `.claude/rules/design.md`.
- **How much do you need?** `components/how-much.tsx` stands on the landing page and, with an address for each answer, at `/dry-fruit-calculator`. The portions and the choice of packs are in `lib/how-much.ts`. The articles about weddings and about pieces in 100 g name the same portions: change them together.
- **Articles go online by themselves.** One with `status: "published"` and a later `published` day waits for that day, in Indian time (`stageOfPost()` in `lib/blog/index.ts`). Until then it is on no page, in no list and has no address. Ask `getPosts()` each time you need the articles, never keep the list, because the day changes. A link to an article that is not online yet is shown as plain text, so its sentence must read well without the link. The owner sees what is coming at `/admin/settings`.
- **The code from Google Search Console** is pasted by the owner at `/admin/settings` and stands in the head of the front page only (`lib/search-code.ts`, `getGoogleCode()`). It must stay there.
- **Texts to begin a new product with** are in `app/admin/products/ready-texts.ts`. They name no place, no price and nothing that needs a paper: those are for the owner to add.
- **Festivals.** Dates, words, colours and the names of the pictures are in `lib/festivals/calendar.ts`. The owner changes dates and words at `/admin/festivals` and switches them on and off there, so read them with `festivalsWith(switches)`. A running one dresses the whole shop: `components/site/site-frame.tsx` sets what `lib/festivals/dressing.ts` takes from it, and the parts are in `components/festival/`. `/festival-preview/<id>` shows one early, on the live site only to the signed-in owner; it has a frame of its own, so it stands outside `app/(website)`. The `festival` skill has the steps.
- Give a section its own file when a page passes about 400 lines. Add `"use client"` only to files that need the browser.

## Things that are easy to get wrong

- **Where data lives.** With `DATABASE_URL` set, products, orders and CMS content use Neon. Without it they use JSON files in `data/`. Files in `data/` can hold customer details and are ignored by git, except `data/settings.json`, an old example that nothing reads. Admin content and payment records use JSON files in both cases. Visits, clicks and uploaded pictures follow the database.
- **`DATABASE_URL` may be the live shop.** Seeding, `init-db`, `db:push`, admin edits and test orders all write to it. Confirm with the owner before running any of them. `schema.sql` drops the core tables.
- **Money units.** The database, orders and Razorpay use paise. The storefront `Product` type and the product create/update APIs use rupees. `convertDBProduct()` and `toCartItem()` convert; use them before showing a stored price.
- **Pages are built once and kept.** The home, shop, product, gift, nutrition, story, blog and sitemap pages do not read the shop on each visit. Code that changes products calls `refreshProductPages()` from `lib/refresh-pages.ts`, or the old price stays until the next deploy. A kept page reads products with `productsForKeptPage()`, so a short database fault is not saved as an empty page.
- **What loads when.** Google's sign-in code is a third of all the code, so `lib/auth-context.tsx` loads it only for someone who was signed in, on `/account` and `/checkout`, or when "Sign in" is pressed. Never import `firebase/*` or `lib/firebase` directly (`tests/weight.test.mjs`). Parts that nobody sees before a press, such as the cart, wait for `useQuiet()`: the page has loaded, or someone touched it. The browser tests use a stand-in for the sign-in, so try the real file by hand after changing it.
- **Festivals** start and end by date. The shop's pages look once an hour (`revalidate` in `app/(website)/layout.tsx`); the admin's switch refreshes them at once. With a database the switches are one hidden row in `hero_content`, so no new table is needed.
- **Checkout has its own frame**: logo, way back, sign-out and a short footer, no menu or search. `components/header.tsx`, `components/footer.tsx` and `ExceptOn` in `components/site/site-frame.tsx` decide by the page address.
- **Checkout is one page**: address, payment, order and one button (`pay-bar.tsx`, fixed to the foot of phones). "Buy now" on a product goes straight there. An address is kept in the browser only when the shopper ticks the box (`lib/saved-address.ts`), and signing out removes it.
- **Bars at the foot of the screen** (buy, pay, cart) carry `data-bar` and call `useBarHeight()`, so notices and the footer keep clear of them. Only one may show on a page.
- **PIN code, state and city.** `lib/pin-state.ts` names a state or city only where the first digits belong to one; what the shopper chose by hand always stays.
- **Two addresses for one food.** The live shop and the starter data name some products differently. Articles may use either: `lib/same-product.ts` finds the one that is sold, and a product that is not sold becomes plain text. `findKind` also takes another sort of the same food, for pictures and serving tips only.
- **Shop filters** live in the page address (`app/(website)/shop/use-shop-filters.ts`), so links, Back and reload work. Pages for shoppers take products from `useShopProducts()`, which leaves out products without a pack size.
- **Customers** in the admin area are worked out from the orders (`lib/persistence/customers.ts`), one for each email. There is no list to edit.
- **Whose data is on screen.** People share computers. Give a component that holds personal details `key={user.uid}`, so it starts empty for the next person.
- **Product views** are recorded only after "Accept All" in the cookie banner. See `trackView` in `lib/use-tracking.ts`. Vercel and Firebase analytics start only then too. The daily totals of visits and clicks are not about a person and do not ask. Add-to-cart events do not check it.
- **Product pictures** go through `productPictures()` in `lib/product-pictures.ts`. It leaves out the old stock photos, some of which show other things, and uses our own drawings in `public/products/` when a product has no upload.
- **The admin area** is `app/admin`: `admin-shell.tsx` is the frame with the menu and "Sign out", `parts.tsx` has its shared pieces, `admin-fetch.ts` sends the owner to the sign-in page when the cookie has ended. It opens from any network address. ADMIN_EMAIL and ADMIN_PASSWORD (10 characters or more) are set at the host, and `lib/sign-in-limit.ts` allows 10 tries in 15 minutes. Its lists and figures are read again every minute while someone is at the page (`use-fresh.ts`), and a new order shows a message. The words at the top of the front page and the owner's line above the menu are changed at `/admin/front-page` (`lib/front-words.ts`, kept with the settings); a running festival takes their place. The old addresses `cms`, `content` and `init-db` lead to the pages that work. The routes under `/api/cms` and `/api/admin/content` still answer, but nothing in the shop shows what they keep.
- **Visits and clicks** are counted by our own code: `components/visit-counter.tsx` sends to `/api/count`, which adds to totals per day in `counters` and keeps nothing about the visitor. The names it takes and their words for the owner are in `lib/traffic.ts`. A new page or a button worth counting is added there, the button with `data-count`. Robots and the signed-in admin are not counted, and a headless Chrome is a robot. How a visit began ("google", "direct") is remembered while the page is open (`lib/count.ts`) and goes with an order, so Analytics can say who found the shop by themselves and bought. The privacy text on the terms page describes this: change both together.
- **Public routes that write** call `isTooMany()` from `lib/rate-limit.ts`, so one computer cannot flood them. Orders: 30 a minute from one address, and 20 tries of a discount code.
- **A search for a customer** goes in the body of a POST, never in an address, because the host logs addresses.
- **What an order means** ("New", "Not paid", counts as a sale) is decided in `lib/order-stage.ts` only, so that the orders page, the dashboard and the figures agree.
- **Prices and texts that shoppers would not believe.** `lib/price-check.ts` knows what some foods cost in Indian shops and warns the owner in the admin area, until they confirm the price. `lib/claim-check.ts` finds words that need a paper. Titles and texts that name foods take them from the shop with `foodsOnSale()`, so they never promise what is not sold.
- **Uploaded pictures.** The live site cannot write files, so with a database they are in the table `pictures` and shown by `/api/pictures/<id>`. The tables `counters`, `pictures`, `shop_settings` and `order_sources` are made by themselves at the first use (`lib/persistence/with-table.ts`).
- **Ids.** Storefront ids are strings such as `product-5` and `variant-12`. Database ids are integers. Firebase user ids are strings and do not fit integer columns.
- **Access.** Admin routes start with `requireAdmin()` from `lib/admin-auth.ts`. Routes that return a customer's own data use `getCustomer()` from `lib/customer-auth.ts`. A new private route needs one of them.
- **Prices.** Totals are worked out in `lib/pricing.ts` with the owner's rules, by both the browser and the server. A code is looked up by `/api/coupons/check` and again with the order; the list of codes never goes to the browser. `/api/orders/create` ignores prices sent by the browser.
- **Paying.** The browser's answer can get lost after the money is taken, so it never decides that a payment failed. `lib/pay-order.ts` always asks `/api/razorpay/check-payment`, which asks Razorpay (`lib/razorpay.ts`). One shop order keeps one Razorpay order, which can be paid only once, so trying again must reuse the same order.
- **Placing an order** (`app/(website)/checkout/use-place-order.ts`). The browser sends a random `key`; the same key gives the same order, so a repeated request does not order twice. `replaces` holds the keys of earlier orders. The server cancels unpaid online ones, and refuses the new order when an earlier one is paid, may still be paid, is cash on delivery or is being prepared. Never cancel an order on its number alone, because tracking links contain it.
- **Payments that confirm themselves.** Razorpay tells `/api/payments/webhook` about a payment or refund, once `RAZORPAY_WEBHOOK_SECRET` is set here and at Razorpay. The route only takes the order's number from the message and asks Razorpay for the truth. Its address must not contain "razorpay", because Razorpay may refuse that.
- **An unpaid online order keeps its price for 3 days** (`PRICE_HOLDS_MS` in `lib/razorpay.ts`). After that, trying to pay it cancels it, so that an old price or an ended code cannot be used.
- **A message for each new order** goes to the devices that the owner switched on at `/admin/settings`. `alertOwner()` in `lib/alerts.ts` sends it, for a new cash order and for the first time an online order is paid. The message is empty, so Google, Apple, Mozilla or Microsoft, who carry it, learn nothing about the order. The words are in `public/admin-alerts.js`, which works only under `/admin`. The key is made at the first use and kept with the settings. At most five a minute, so that made-up orders cannot make the phone ring without end. The panel shows how many other devices get messages and can switch them off.
- **Couriers** and the pages where a parcel can be followed are in `lib/couriers.ts`. Open such a page before you add it. The owner writes the number in the order's window, and the tracking page shows it.
- **Late or odd payments.** "Check payments" on the admin's orders page asks Razorpay about the last 100 orders. One that was paid there by a link becomes an order too, with only what Razorpay knows about the buyer: what is unknown stays empty and is never made up. Money for a cancelled order shows as "Paid, check refund" until Razorpay says it was refunded. An order that was refunded in full before it was sent is cancelled, so that nobody packs it. The site never refunds by itself.
- **Public routes that ask Razorpay** use `askOrderPayment()`, once a second per order at most, and `inTime()`, because Razorpay's library waits for ever.
- **Changing a JSON file** that shoppers write to (orders, payments) goes through `changeFile()` from `lib/file-store.ts`. Without it, two changes at the same moment lose one.
- **Secrets** go in `.env.local`, which is not committed. The GitHub repository is public.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
