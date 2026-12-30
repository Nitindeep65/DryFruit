---
name: marketing
description: Runs free marketing for ValleyNuts - today's or this week's actions, ready-to-send drafts, festival timing, gift and office outreach, Google listings, reviews and the weekly numbers. Use for "marketing", "how do we get orders", "write a WhatsApp message", "reel idea", "festival plan" or "what worked".
argument-hint: "[today | week | a festival | a channel | numbers]"
---

# Marketing without a budget

Task: $ARGUMENTS

The plan is `marketing/30-day-plan.md`, drafts are in `marketing/messages.md`, results in `marketing/weekly-numbers.md`. With nothing given, prepare today's step.

## Steps

1. Look at the date, the plan, last week's numbers and the next last-order date.
2. Check that the step's "needs" are true on the live site: a working phone number, stock, a page to link to. If not, say so and give the owner the shorter path.
3. Draft with the `marketing-planner` agent. Text for the site itself goes to `ui-ux-expert` or `blog-writer`.
4. Check every claim, price and date against `.claude/rules/claims.md`, `lib/shop-facts.ts` and what is saved at `/admin/settings` (fees, delivery days, codes).
5. Give the owner copy-ready text, who to send it to, and the minutes it takes. **The owner sends. Claude does not post, message, sign up or upload.**

## Order of effort

1. People who know the owner, and past buyers who agreed to messages: WhatsApp Business.
2. Gifts: wedding planners, caterers, small offices, Ramadan and festival boxes. One order here equals dozens of single packs.
3. Google Merchant Center free listings and Search Console. Free, slow, lasting.
4. After every delivery: ask for a review, then for an introduction to one friend.
5. One filmed clip used three times: Reel, Short, WhatsApp Status.

Drop a channel after three honest weeks without an order. Write down why.

## Rules

- Message only people who said yes, and keep a note of when and how. Stop at the first no.
- No promotional SMS or calls without TRAI registration. No scraped lists. Business emails are picked by hand, written for that business, with one follow-up at most.
- Never write, buy or reward a review. Ask every buyer, not only happy ones. Google forbids [incentives and selective asking](https://support.google.com/contributionpolicy/answer/7400114).
- Creators who get a free pack must say so in the post ([ASCI rules](https://www.ascionline.in/)).
- No invented hurry. A last order date is real: festival date minus the slowest delivery time minus packing.
- No customer details in prompts, files, designs or posts.
- Every link carries a tag, for example `?utm_source=whatsapp&utm_campaign=ramadan`, so orders can be counted.
- A price, discount, free pack or new promise is the owner's decision first.

## Reporting

Once a week, orders and rupees first: visitors, orders, average order, cash-on-delivery refusals, bulk enquiries, repeat buyers. One thing to stop, one to repeat, one to try. Give expectations as a range with the arithmetic. Never promise revenue.
