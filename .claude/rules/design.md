---
paths:
  - "app/**/*.{tsx,css}"
  - "components/**/*.{tsx,css}"
---

# Look and feel

A calm Kashmiri table: sand, walnut wood, deodar green, good food in plain bowls. The product picture and the price are the loudest things on a page. When in doubt, take something away.

## Colour

The tokens are in `app/globals.css`. Use them instead of new hex values. Measured contrast on white (normal text needs 4.5, large text from 24px and icons need 3):

| Token | Contrast | Use for |
| --- | --- | --- |
| `walnut` | 13.8 | headings, body text, chosen options |
| `deodar` | 13.4 | the one dark band of a page, with `cream` text (the landing page has more, see below) |
| `terracotta-dark` | 7.9 | hover of the main button |
| `muted-foreground` | 6.5 | secondary text |
| `sage` | 6.0 | success, always with a word or icon |
| `terracotta` | 5.8 | the main button with white text, links, icons |
| `earth` | 5.6 | quiet icons and lines |
| `destructive` | 5.2 | errors |
| `gold` | 2.2 | thin lines, and text on `deodar` or `walnut` (6.0) |

`background` is the page, `sand` a tinted band, `card` (white) a form or panel. No purple, blue, pink, emerald or amber, no gradients, glows, glass or blur. Colour never carries meaning alone. A running festival brings its own colours, only in the places it dresses (see below).

## Type

- **Marcellus** (`font-heading`) for `h1`, `h2` and names of groups, from 20px up. It has one weight, so never make it bold.
- **Figtree** (`font-sans`) for everything else, prices too: Marcellus has no ₹. Weights 400, 500, 600, and 700 for prices.
- Body text 16px, secondary 14px, never under 12px. Normal letters: no small capitals with wide spacing above headings.
- `tabular-nums` on prices and quantities.

## Shape, space and pictures

- Corners: `rounded-lg` for buttons and fields, `rounded-xl` for pictures and panels, `rounded-full` only for round icons and filter chips.
- Lines (`border-border`) instead of shadows. Space groups things; use a card only when space is not enough.
- Page width and air come from `Container` and `Section` in `components/site/section.tsx`.
- One khatamband strip (`khatamband`) per page at most besides the footer, never behind text.
- Product pictures are our own drawings of a bowl on sand, in `/public/products`. They are illustrations, and the footer says so. Photos uploaded by the owner win over them.
- The picture at the top of the home page has a dot on each bowl that opens the product (`HeroPicture`). The places are in `lib/scenes.ts`: when a picture changes, measure them again. "What does a handful cost?" (`Handful`) shows a close-up for each food; a food without a true picture of 30 g is left out.
- A picture that shows an amount shows the true one. The heaps are 30 g each, counted.
- Icons: lucide, 1.5 to 1.75 stroke, plus the food icons in `components/site/icons.tsx`. No emoji.

## Parts to reuse

`components/site/`: `SiteFrame` (all that stands around a page), `Container`, `Section`, `SectionHeading`, `PageHeader`, `Breadcrumbs`, `TextLink`, `ProductImage`, `ProductLine` (a product in one row, for a chosen `pack` too), `SignedInLine`, `ExceptOn` (hides the shop's frame on some pages), `QuantityStepper`, `Morph`. `components/product-card.tsx`. `lib/format.ts`: `rupees`, `packSize`, `pricePer100g`, `percentOff`. `lib/shop-facts.ts`: `SHOP`, `DELIVERY`, `SHOP_GROUPS`, `enquiryLink`. `lib/moments.ts`: what a product goes with. `lib/questions.tsx`: questions and answers for the home and help pages.

Nothing is drawn by the browser itself. Use `SelectField`, `DateField`, `Checkbox`, `NumberField` and `ConfirmDialog` from `components/ui/` instead of `<select>`, `<input type="date">`, `<input type="checkbox">`, number arrows, `alert()` and `confirm()`.

Buttons are `Button` or, for links, `buttonVariants`: `variant="cta"` for the one main action, `quiet` for the second, `light` on dark bands, with `size="xl"` or `"touch"`. `components/ui/*` wrap Base UI, so there is no `asChild`: pass `render={<Link />}` with `nativeButton={false}`.

## The landing page

It is the one page that may show off: an evening at a Kashmiri table, from the window arch at the top to the lanterns at the end. The owner asked for the best effects here, so these go beyond the rules for other pages. Its own movement is in `components/home/home.module.css` and `journey.module.css`; do not copy it to pages where people buy.

- **One idea per part**: the wall with the arch opens (`HeroPicture`), line icons draw themselves (`Promises`), the next picture is drawn over the last (`Moments`), prices roll (`Handful`), bowls gather on a tray, one for each person (`HowMuch`), the lid slides off (`BoxBuilder`), the landscape travels (`Journey`), the lanterns are lit (`Evening`), the name comes up behind the hills (`Valley` in the footer). Take one away before adding another.
- **Words first.** The headline and its buttons are readable and work from the first moment. The wall lies behind them and is gone after 1.4 s. After that the picture turns a little towards the mouse (`Depth`), and what falls in front of it turns more.
- **The scroll belongs to the visitor.** Effects follow the page's own scrolling. Nothing changes its speed, and only the journey stays in place for a while: about two screens with three places, three with eight.
- **Only `transform`, `translate`, `scale`, `opacity` and `clip-path` move**, so it stays smooth on cheap phones. No library for it: `animation-timeline: view()`, and a small script for the journey. An ancestor with `overflow-hidden` breaks `view()`; use `overflow-clip`.
- **Without it everything is finished**: under "reduce motion", in browsers without `animation-timeline`, and on low screens, where the journey moves by tapping a sign.
- **It shows what is sold.** Groups, bowls, heaps, places and answers come from the products, so the page is whole with four products or with twenty. Look at it with both.

## While a festival runs

The owner wants it to be felt on the whole site. So it dresses the line at the top, the logo, the garland under the header, the heads of pages, the cart, the phone menu, the badge on its two products and the sky at the foot of the page. The `festival` skill says how one is made. For everything you build:

- **Without a festival nothing shows.** The classes `garland`, `festival-mark`, `festive` and `festive-card`, and all that begins with `festival:`, do nothing then. Compare the page with festivals off before and after your change: it has to be the same.
- **The top of a page goes up behind the garland** with `under-garland` and keeps `--trim` free, as `PageHeader` does. A page without a coloured head needs nothing.
- **What opens outside the page**, such as the cart, spreads `useDress()` on its outer element. `useFestival()` has the words, the badge and the picture.
- **The shop's own colours stay** on prices, main buttons and forms. On a dark head of a page the main button turns light, because orange sinks into red (`HeadButton`), and a form stands on a white card (`festive-card`). No orange words there.
- **Movement:** only the banner loops. The garland comes down once, the sky at the foot follows the scrolling, and where a product lands in the cart five small signs fly up for 0.4 s.
- **Checkout stays as it is.** Only after the order is placed there is a greeting, and it does not print.

## Decisions on a page

- One main action per screen, worded as what happens: "Add to cart", "Pay ₹1,797".
- Show the full price, pack size, delivery cost and stock before checkout. No surprise at the last step.
- Ask only for what an order needs. Show an error beside its field, say how to fix it, and keep what was typed.
- Every list, form and button has a loading, empty, error and disabled state. A control that does nothing yet is not shown.
- Motion after an action explains the change and ends within 250ms, or 350ms when a picture grows into its page (`Morph`).
- On scroll, a card or picture may rise into place with `reveal`. Text, prices and buttons never wait for an animation, and nothing is hidden if the browser cannot do it.
- Only festival decoration loops, and it has a pause button. Everything stands still under "reduce motion", and then still looks finished.
- No false urgency: no invented timers, stock counts or "people are viewing this". No pre-ticked extras.
- Write Indian formats: ₹1,797, `en-IN` dates, 10-digit mobile, 6-digit PIN code.
- Words: short, plain, friendly. Say what is true and useful to the buyer; see `claims.md`.
