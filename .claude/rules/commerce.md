---
paths:
  - "app/api/**/*.ts"
  - "lib/**/*.{ts,tsx}"
  - "app/*/checkout/**"
  - "components/cart-drawer.tsx"
---

# Orders and payments

- **The server decides the price.** It looks up each variant and works out the total with `lib/pricing.ts` and the owner's saved rules. The browser sends what is being bought and the total it showed. If they differ, the order is refused with `CART_CHANGED` and the cart refreshes.
- **One place for price rules.** The arithmetic is in `lib/pricing.ts`; the owner's fees and codes come from `lib/persistence/settings.ts`. The cart, checkout, product page and server all use them. The numbers in `lib/shop-rules.ts` and `lib/coupons.ts` are only for a shop where nothing has been saved.
- **An order is paid only when** the Razorpay signature is valid, the payment is `captured`, and its amount, currency and order match the stored order.
- **Every step can happen twice**, and Razorpay's messages can come late or in the wrong order. A repeated request must not create a second payment, or move a shipped order back.
- **All or nothing.** If part of an order cannot be saved, save none of it and tell the customer. If money may have been taken, say so and give the payment id.
- Convert between rupees and paise once, at the boundary, and name variables for their unit (`totalPaise`).
- Do not connect to the database when a module loads. Use `isDatabaseConfigured` inside the handler, so the site still builds and runs without it.
- Files written to disk do not survive on Vercel or Netlify, so uploads and records need real storage in production.
- Do not present invented reviews, ratings, certifications, stock levels or customer counts as real. Ask the owner for the facts.
