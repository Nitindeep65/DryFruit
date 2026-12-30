---
paths:
  - "app/api/**/*.ts"
  - "app/admin/**/*.tsx"
  - "lib/**/*.{ts,tsx}"
  - "{middleware,proxy}.ts"
  - "next.config.ts"
---

# Keeping the shop and its customers safe

## Who may do this

- Every admin handler starts with `const denied = await requireAdmin(); if (denied) return denied;`. Hiding a page in the browser protects nothing. The address check in `middleware.ts` is an extra layer only, because an address comes from request headers.
- A handler that returns someone's own data gets the person from `getCustomer(request)`. Never take an email, phone, user id or role from the URL or body as proof of who is asking.
- A handler that is meant to be open to everyone is listed with its reason in `scripts/safety-check.mjs`. It returns only what a stranger may see. Order tracking shows city and state, not name, street, phone or email.
- If a password or key is missing, the feature refuses to run. No defaults, no demo logins. Compare secrets with `crypto.timingSafeEqual`.
- Limit repeated attempts on sign-in and on anything that sends a message or costs money.

## What comes in

- Treat every value from the browser as hostile: check its type, length and range, and pick the fields you expect by name. Never spread a request body into a record.
- Use Drizzle or tagged `sql` templates. Never build a query from joined strings.
- Uploads: admin only, allowed image types, a size limit, and a file name and extension chosen by the server. No SVG, since it can carry scripts.
- Show customer text as text. `dangerouslySetInnerHTML` is only for content written in this repository.
- Only redirect to paths on this site. Only fetch addresses from a fixed list.

## What goes out

- Customers get a short plain message. The details go to the server log, without names, emails, phones, addresses, tokens or request bodies.
- On an error, return an error status. Never return sample figures marked as success.
- Only names starting with `NEXT_PUBLIC_` reach the browser, so nothing secret may have that prefix. Browser files never import `lib/db`, `lib/admin-auth`, `lib/customer-auth` or `lib/persistence/*`.
- Sign-in cookies are `httpOnly`, `secure` and `sameSite`. Never keep a token or password in `localStorage`.

## Customer privacy

- Collect only what an order needs, and use it only for that.
- Analytics beyond the essentials runs only after the shopper accepts it in the cookie banner.
- Order, payment and customer files stay out of git. The GitHub repository is public.

Run `npm run check:safety` after changing any of these files.
