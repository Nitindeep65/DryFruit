# Get listed: Google, Bing, ChatGPT and Google Shopping

The site does its part by itself now. These steps need your accounts, so only you can do them. About two hours in all, once. Do them **after** the new site is live.

## Before you start

- [ ] **Look over every price and pack** in the admin under Products.
- [ ] **Read the live product texts.** Keep a claim about tests, certificates, origin or ingredients only where you have the paper for that product. Google reads these texts, and Merchant Center can close an account for claims that are not true.
- [ ] **Real photos of the real packs.** Google Shopping refuses pictures that do not show the product.

## 1. Google Search Console (15 minutes)

The same steps are in the admin under Settings → "Be found on Google".

1. Open search.google.com/search-console and add the property `https://www.valleynuts.shop` as "URL prefix".
2. Choose "HTML tag" and press "Copy".
3. Paste the line in the admin under Settings → "Be found on Google", save it, go back to Google and press "Verify". The code stays in the shop, because Google looks for it again.
4. Sitemaps → add `sitemap.xml`. Then add `feeds/blog.xml`.
5. URL inspection → paste each of these and press "Request indexing": the home page, `/shop`, `/shop/nuts`, `/shop/dried-fruits`, and each product.

## 2. Bing Webmaster Tools (10 minutes)

ChatGPT search and Copilot use Bing, so this counts for AI answers.

1. Open bing.com/webmasters, choose "Import from Google Search Console". Nothing else is needed.
2. If you do not import: take the `msvalidate.01` code and add it at Vercel as `BING_SITE_VERIFICATION`.
3. After each deploy with new pages: `node scripts/tell-search-engines.mjs` shows the pages, with `--send` it tells Bing at once.

## 3. Google Merchant Center, free listings (60 minutes)

Shows your products in the Shopping tab free of charge.

1. Open merchants.google.com, add the business and confirm the website (it uses Search Console).
2. Add products → from a file → "Enter a link to your file": `https://www.valleynuts.shop/feeds/google.xml`. Choose "daily".
3. Shipping: ₹49, free from ₹499, 1 to 2 days to pack, 2 to 5 days on the way. Returns: 7 days, link `https://www.valleynuts.shop/terms#returns`.
4. Turn on "Free listings". Leave paid adverts off.

The file always has the prices of the shop. It leaves out products without an uploaded photo, and shilajit.

## 4. Google Business Profile (20 minutes)

For "dry fruits near me". It needs a phone number that you answer and an address or a delivery area. Same name, email and phone as on the site.

## 5. One setting at Vercel (2 minutes)

`valleynuts.shop` sends people to `www.valleynuts.shop` with a temporary redirect (307). Settings → Domains → choose the permanent one (308), so Google counts both as one address.

## How to see if it works

| When | Look at | Good sign |
| --- | --- | --- |
| After 3 days | Search Console → Sitemaps | "Success" |
| After 2 weeks | Search Console → Pages | Products and articles are "Indexed" |
| After 4 weeks | Search Console → Performance | First words that people typed. Send them to Claude: they are the next articles |
| Monthly | Ask ChatGPT, Perplexity and Google "W240 or W320 cashew" and "are Medjool dates grown in India" | We are named as a source |

New shops are found slowly. Weeks for the shop's own name, months for words such as "buy walnuts online", where large shops stand. The articles aim at questions that large shops do not answer.
