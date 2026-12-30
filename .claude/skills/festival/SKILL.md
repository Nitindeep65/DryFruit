---
name: festival
description: Makes, changes or switches off a festival banner on the ValleyNuts site - Diwali, Eid, Christmas, New Year, Holi, Rakhi, a local fair or any other day - with its own decoration, words, products and dates. Use for "make a banner for …", "it is … festival", "change the Diwali banner", "add next year's dates" or "turn the banner off".
argument-hint: "[festival, and what the owner wants to say]"
---

# Festival banner

Task: $ARGUMENTS

A festival changes three things: the line at the very top of every page, the top of the home page, and which products come first there. It starts and ends by its dates. The owner switches each one on or off, or all of them, at `/admin/festivals`, and it works at once.

## Where it is

| What | Where |
| --- | --- |
| Dates, words, colours, products | one entry in `lib/festivals/calendar.ts`; every field is explained in `lib/festivals/types.ts` |
| Decoration | one component per festival in `components/festival/looks/`, listed in `looks/index.tsx` |
| Wide pictures | `public/festivals/`, and where the bowls stand in them in `lib/scenes.ts` |
| Which one shows today | `pickFestival()` in `lib/festivals/index.ts` |
| Look at one without switching it on | `/festival-preview/<id>` (on the live site only after signing in to the admin area) |

## Steps

1. **Look if it exists.** Most Indian festivals are in the calendar already. Then only its dates or words need work.
2. **Check the date** with a search, never from memory. Use the government's holiday order for the year (DoPT) or the state's list, and a second source. Moon festivals get `moon: true`. Write the source above `dates`. If no date is published, do not name one on the page.
3. **Learn how people keep the day**, and what of ours is really on that table. The banner speaks about that. If nothing fits, tell the owner so.
4. **Decoration.** Use a look that belongs to the festival, or draw a new one as an SVG component:
   - It belongs to that festival alone and is recognised without reading. Leave out gods, holy texts, the national flag, the Ashoka wheel, and characters or logos that belong to somebody.
   - On phones it stays in the top 5.5rem, on computers clear of the left middle, where the words are.
   - Movement is slow and uses the classes in `festival.module.css`, so the pause button and "reduce motion" work.
5. **Picture.** Without `scene`, the first three products of the shelf stand in arches. That is ready at once. For a wide scene, reuse one in `lib/scenes.ts`, or make one as in [pictures/README.md](pictures/README.md).
6. **Words.** A title of up to 40 letters that breaks into lines of about 16, two short sentences, one button that says what happens. `.claude/rules/claims.md` holds. No discount unless the owner gave it, and then the code must exist at `/admin/settings`. No countdown. Mourning days such as Muharram and Good Friday get no banner.
7. **Dates of display.** Start about as early as people buy: gifts 2 to 3 weeks before, the kitchen 5 to 7 days before. Orders take 3 to 7 business days.
8. **Test.** Run `npx tsc --noEmit`, `node --test tests/festivals.test.mjs` and `npm test`. Look at `/festival-preview/<id>` at 320, 390, 768 and 1440 px.
9. **Show the owner** a phone and a computer picture. A new banner reaches the live shop only with the next deploy, which needs their yes. Switching an existing one on or off, or changing its dates and words at `/admin/festivals`, does not need a deploy.

## Switching off

The owner does it at `/admin/festivals`. If they ask you: the switch on the live shop is live data, so say what you will change and wait for a yes. To take one away for good, delete its entry from the calendar.

## Every autumn

Entries without future dates show "Needs next year's dates" at `/admin/festivals`. The order for the next year comes out around July. Add the new dates and leave the old ones.
