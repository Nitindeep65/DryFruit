---
name: festival
description: Makes, changes or switches off a festival on the ValleyNuts site - Diwali, Eid, Christmas, New Year, Holi, Rakhi, a local fair or any other day - with its own garland, picture, colours, words, products and dates on the whole shop. Use for "make a banner for …", "it is … festival", "change the Diwali banner", "add next year's dates" or "turn the banner off".
argument-hint: "[festival, and what the owner wants to say]"
---

# A festival on the site

Task: $ARGUMENTS

A running festival dresses the whole shop: the line at the very top, a garland under the header, its sign on the logo, the heads of the pages, the cart, the phone menu, a badge on its two products, the sky at the foot of every page, and on the home page the banner and the products that come first. It starts and ends by its dates. The owner switches each one on or off, or all of them, at `/admin/festivals`, and it works at once. Without a festival the shop looks as if none of this existed.

## Where it is

| What | Where |
| --- | --- |
| Dates, words, colours, products, and the names of everything below | one entry in `lib/festivals/calendar.ts`; every field is explained in `lib/festivals/types.ts` |
| Garland (`-trim`) and sign (`-mark`) | `public/festivals/ornaments/` |
| Wide pictures | `public/festivals/`, and where the bowls stand in them in `lib/scenes.ts` |
| What moves in the banner | `components/festival/looks/`, listed in `looks/index.tsx` |
| The sky at the foot of every page | `components/festival/horizon.tsx` |
| What the rest of the shop takes from a festival | `lib/festivals/dressing.ts`, set on the page by `components/site/site-frame.tsx`; the classes are in `app/globals.css` under "A running festival dresses the whole shop" |
| Which one shows today | `pickFestival()` in `lib/festivals/index.ts` |
| Look at one without switching it on | `/festival-preview/<id>` (on the live site only after signing in to the admin area) |

## Steps

1. **Look if it exists.** Most Indian festivals are in the calendar already. Then only its dates or words need work.
2. **Check the date** with a search, never from memory. Use the government's holiday order for the year (DoPT) or the state's list, and a second source. Moon festivals get `moon: true`. Write the source above `dates`. If no date is published, do not name one on the page.
3. **Learn how people keep the day**, and what of ours is really on that table. The banner speaks about that. If nothing fits, tell the owner so.
4. **Garland and sign.** They hang on every page, so they say which festival it is:
   - They belong to that festival alone and are recognised without reading.
   - Leave out gods, holy texts, and characters or logos that belong to somebody. The national flag and the Ashoka wheel may not be used as decoration or to sell things; pinwheels, kites and flowers in the same colours are fine.
   - Draw them as in [pictures/README.md](pictures/README.md).
5. **Picture.** Without `scene`, the first three products of the shelf stand in arches. That is ready at once. For a wide scene, reuse one in `lib/scenes.ts`, or draw one as in [pictures/README.md](pictures/README.md). Put things of the day on the table, not only nuts.
6. **Look and sky.** Choose from those that exist before you add one. What moves stays small and slow, leaves the words readable, and uses the classes in `festival.module.css`, so the pause button and "reduce motion" work. Nothing loops outside the banner.
7. **Colours.** `ground` is the left edge of the picture. It also becomes the head of every page, so the words on it need a contrast of 5.5. A light `ground` needs a dark `strip` for the line at the top.
8. **Words.** A title of up to 40 letters that breaks into lines of about 16, two short sentences, one button that says what happens, a badge of up to 18 letters. `.claude/rules/claims.md` holds. No discount unless the owner gave it, and then the code must exist at `/admin/settings`. No countdown. Mourning days such as Muharram and Good Friday get no banner.
9. **Dates of display.** Start about as early as people buy: gifts 2 to 3 weeks before, the kitchen 5 to 7 days before. Orders take 3 to 7 business days.
10. **Test.** Run `npx tsc --noEmit`, `node --test tests/festivals.test.mjs` and `npm test`. Look at `/festival-preview/<id>` at 320, 390, 768, 1440 and 1920 px, from the top to the foot. Then switch it on in a copy without `DATABASE_URL` and look at `/shop`, a product, `/terms` and the open cart.
11. **Show the owner** a phone and a computer picture. A new festival reaches the live shop only with the next deploy, which needs their yes. Switching an existing one on or off, or changing its dates and words at `/admin/festivals`, does not need a deploy.

## Switching off

The owner does it at `/admin/festivals`. If they ask you: the switch on the live shop is live data, so say what you will change and wait for a yes. To take one away for good, delete its entry from the calendar.

## Every autumn

Entries without future dates show "Needs next year's dates" at `/admin/festivals`. The order for the next year comes out around July. Add the new dates and leave the old ones.

New Year names the year: `{year}` in its words fills itself in. Its picture shows the year in balloons, so draw the next one too (the pictures for 2027 and 2028 exist). Without it the shop shows the picture that has no year.
