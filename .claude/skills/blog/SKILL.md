---
name: blog
description: Plans, researches, writes, checks and files a ValleyNuts blog article for search engines and AI answers (SEO and AEO), from the question to the finished page. Use for "write a blog", "next article", "update this article", "content plan" or "why is this article not found".
argument-hint: "[a question, an article number from marketing/blog-plan.md, or 'next']"
---

# Blog

Task: $ARGUMENTS

With "next" or nothing given, take the first open article in `marketing/blog-plan.md`.

## Steps

1. **Research** with the `seo-researcher` agent, unless the plan already holds the sources. Get a brief.
2. **Write** with the `blog-writer` agent, one agent per article. Several articles may run at once, but then only you edit `lib/blog/posts/index.ts`.
3. **Check** each fact yourself against its source, and each sentence against `.claude/rules/claims.md`.
4. **Look** at the page at 390px and 1440px. Run `npx tsc --noEmit`, `npx eslint lib/blog components/blog` and `npm test`.
5. **Show the owner** the draft with what needs their eye. Articles stay `status: "draft"` until they say yes to that article. Drafts are not on the live site.
   With their yes, set `status: "published"` and `published` and `updated` to the day it should go online. It waits for that day and then appears by itself. One or two a week. Any sentence with a link to a later article must read well as plain text.
   With their yes, set `status: "published"` and `published` and `updated` to the day it should go online. It waits for that day and then appears by itself. One or two a week. Any sentence with a link to a later article must read well as plain text.
6. After it is live: tick it off in the plan with the date, and link to it from one or two older articles.

## What Google, Bing and AI answers reward

There is no trick and no fixed length. Google says so in its [guide for AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): the same pages that help people are used for AI answers.

- **One real question per article.** Do not make several thin pages for the same question; Google treats [doorway pages and mass-made pages](https://developers.google.com/search/docs/essentials/spam-policies) as spam. One or two well-checked articles a week is the most.
- **Something only we can say.** Our own weight per 100 g, count per pack, a photo of the real pack, how it tastes after a night in water. If we have nothing, ask the owner to measure it. Never invent it.
- **The answer first**, in two or three sentences that make sense when quoted alone. That is the `answer` field.
- **Clear headings, a table where people compare, sources that can be opened.** Bing names these as what makes a page easy to [quote in AI answers](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview).
- **Every number has a first-hand source**, or it is left out.
- **Links that help**: one or two products, one or two other articles, with words that say where they lead.
- **Real dates.** Change `updated` only after a real change.

Skip: keyword lists, repeated keywords, `llms.txt`, bought links, FAQ markup (Google [ended that result](https://developers.google.com/search/docs/appearance/structured-data/faqpage) in 2026), "ultimate guide" titles.

## How we write

- Short, plain, warm English. Words people use here: akhrot, badam, khajur, khurmani, with the English word beside it once.
- Say "we sell this" when we do. Name the case where something else is the better buy.
- Prices from the shop change, so link to the product instead of writing its price. Market prices need a date.
- No health effects. Nutrition figures only with their table. No "fresh" for dried goods, no "best", "100%", "pure", "authentic".
- No invented farmer, visit, customer or test. No first-person story that did not happen.
- Pictures: ours, from `/public/products`, or the owner's photos. The alt text says what is in the picture, and a drawing is not called a photo of our pack.

## Where things are

- An article: `lib/blog/posts/<slug>.ts`, listed in `lib/blog/posts/index.ts`. Its shape: `lib/blog/types.ts`. A changed slug breaks links, so keep it.
- The page, article data for search engines, sitemap entry and home page teaser are made from that file.
- The plan and facts already checked: `marketing/blog-plan.md`.

## Checklist before showing the owner

- [ ] The title is the question or a plain subject, up to 60 letters. The description is up to 155.
- [ ] The answer stands alone and is not repeated in the first paragraph.
- [ ] Every number and outside fact is in `sources`, and I opened each address today.
- [ ] Nothing in `claims.md` under "Never write" appears, also not as a hint.
- [ ] Every product named is one we sell, with the origin from its page.
- [ ] At least one table, list or step the reader can use right away.
- [ ] One or two product links and one or two article links.
- [ ] Read aloud once: no filler, no "in today's world", no sentence that says nothing.
