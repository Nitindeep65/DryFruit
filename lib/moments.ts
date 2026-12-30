import type { Product } from "./data";
import { findKind, isSameKind } from "./same-product";

const [walnuts, almonds, cherries, cashews, dates, apricots, honey] = [
  "kashmiri-walnuts", "kashmiri-mamra-almonds", "kashmiri-dried-shahi-cherries", "premium-cashew-nuts", "kashmiri-mazafati-dates", "kashmiri-dried-apricots", "kashmiri-wild-mountain-honey",
];

export interface Moment {
  id: string;
  name: string;
  /** One thing worth knowing in the kitchen. Nothing about health, see .claude/rules/claims.md. */
  tip: string;
  picture: string;
  alt: string;
  /** What is bought for it, the most important first, each with the tip that its own page shows. */
  uses: [slug: string, tip: string][];
}

/** What the products are for. The home page, the shop and the product pages show them. */
export const MOMENTS: Moment[] = [
  {
    id: "guests", name: "A tray for guests", picture: "/moments/guests.jpg", alt: "A round wooden tray with bowls of walnuts, almonds, cashews, dates and cherries",
    tip: "Fill the bowls high and put a spoon in. Keep dates on a plate of their own, with a small bowl for the stones.",
    uses: [
      [walnuts, "Give them the biggest bowl. A small dish of honey beside it is for dipping."],
      [almonds, "Toast them in a dry pan for a few minutes and let them cool. They turn crisp."],
      [dates, "Put them on a plate of their own, with a small bowl for the stones."],
      [cashews, "Warm them in a little ghee with salt and black pepper just before the guests come."],
      [cherries, "Set them beside the pale nuts. They bring colour to the tray."],
    ],
  },
  {
    id: "kahwa", name: "Kahwa and chai", picture: "/moments/kahwa.jpg", alt: "A glass of kahwa with slivered almonds, beside a copper samovar",
    tip: "Slivered almonds go into the cup first. Stir the honey in when the tea has cooled a little.",
    uses: [
      [almonds, "Cut them into slivers and put them into the cup first, then pour the hot kahwa."],
      [honey, "Stir it in when the tea has cooled a little."],
      [walnuts, "Serve a few halves on the side. They go well with saffron and cardamom."],
    ],
  },
  {
    id: "breakfast", name: "Breakfast", picture: "/moments/breakfast.jpg", alt: "A bowl of curd with walnuts, almonds, apricots and cherries, and a jar of honey",
    tip: "Soak the apricots overnight. In the morning, chop a few walnuts over the porridge or the curd.",
    uses: [
      [apricots, "Soak them overnight. In the morning, cut them over the porridge and use the water too."],
      [walnuts, "Chop a few over porridge or curd, just before you eat."],
      [honey, "A spoon over curd and fruit is enough."],
      [almonds, "Soak them overnight, and the skin comes off by itself."],
      [cherries, "Stir them into the warm porridge, so that they get soft."],
    ],
  },
  {
    id: "cakes", name: "Cakes and bread", picture: "/moments/cakes.jpg", alt: "A fruit cake with cherries inside and walnuts, almonds and cherries on top",
    tip: "Toss the cherries in a spoon of flour, so that they do not sink to the bottom of the cake.",
    uses: [
      [cherries, "Toss them in a spoon of flour, so that they do not sink to the bottom."],
      [walnuts, "Toast them, chop them roughly and stir them in last."],
      [almonds, "Press whole ones into the top before the cake goes into the oven."],
      [dates, "Take out the stones and soak the dates in hot water. The cake stays moist."],
    ],
  },
  {
    id: "mithai", name: "Mithai at home", picture: "/moments/mithai.jpg", alt: "Cashew barfi with almonds and cherries on a brass plate",
    tip: "Grind cashews cold and in short bursts. When they get warm, they turn into a paste.",
    uses: [
      [cashews, "Grind them cold and in short bursts. When they get warm, they turn into a paste."],
      [almonds, "Soak and peel them before you grind them. The barfi turns out pale and smooth."],
      [dates, "Take out the stones, knead the soft dates with chopped nuts and roll them into laddoos."],
    ],
  },
];

/** The moments with up to three of their products that can be bought. One without any is left out. */
export function momentsWith(products: Product[]) {
  return MOMENTS.map((moment) => ({
    ...moment,
    products: moment.uses.flatMap(([slug]) => findKind(products.filter(({ variants }) => variants.some((pack) => pack.inStock)), slug) ?? []).slice(0, 3),
  })).filter((moment) => moment.products.length > 0);
}

/** What one product is good for, with its own tip. */
export const usesOf = (slug: string) => MOMENTS.flatMap(({ uses, ...moment }) => {
  const use = uses.find(([other]) => isSameKind(other, slug));
  return use ? [{ ...moment, tip: use[1] }] : [];
}).slice(0, 3);
