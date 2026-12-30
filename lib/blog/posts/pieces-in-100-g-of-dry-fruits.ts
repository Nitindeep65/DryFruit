import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "pieces-in-100-g-of-dry-fruits",
  title: "How many almonds, cashews or walnuts are in 100 g?",
  description:
    "Pieces in 30 g, 100 g and 250 g of almonds, walnuts, cashews and dates, and what a cup weighs. For recipes, tiffin boxes and party shopping without a scale.",
  published: "2026-12-30",
  updated: "2026-12-30",
  topic: "Buying guides",
  picture: { src: "/moments/guests.jpg", alt: "Drawing of a round wooden tray with bowls of almonds, walnuts, cashews, cherries and dates" },
  answer:
    "100 g is about 83 almonds, 50 walnut halves, 50 cashews of size W240 or 68 of size W320, or 4 large Medjool dates without stones. Small Kashmiri almonds come to about 120. A handful of 30 g is about 25 almonds, 15 walnut halves or 15 to 20 cashews.",
  body: [
    { type: "p", text: "Recipes ask for grams, and hands count pieces. This table translates. The weights are averages, so count on a few more or less." },
    { type: "h2", text: "Pieces by weight" },
    {
      type: "table",
      caption: "Pieces without shell or stone, worked out from average weights",
      head: ["What", "One weighs", "30 g", "100 g", "250 g"],
      rows: [
        ["Almonds, usual size", "1.2 g", "25", "83", "208"],
        ["Almonds, small Kashmiri", "0.83 g", "36", "120", "300"],
        ["Walnut halves", "2 g", "15", "50", "125"],
        ["Cashews W240", "2 g", "15", "49 to 53", "121 to 133"],
        ["Cashews W320", "1.5 g", "20", "66 to 71", "165 to 177"],
        ["Medjool dates", "24 g", "1", "4", "10"],
        ["Deglet Noor dates", "7 g", "4", "14", "35"],
      ],
    },
    { type: "p", text: "Weights in the shell are another matter. Seven walnuts give about 28 g of kernels, so for 100 g of kernels you crack about 25. Whether that saves money is in [walnuts in the shell or kernels](/blog/walnuts-in-shell-or-kernels)." },
    { type: "h2", text: "What a cup weighs" },
    {
      type: "table",
      caption: "One US cup (about 240 ml). An Indian steel katori is often smaller, so measure yours with water once.",
      head: ["What", "One cup"],
      rows: [
        ["Whole almonds", "143 g"],
        ["Slivered almonds", "108 g"],
        ["Ground almonds", "95 g"],
        ["Walnut halves", "100 g"],
        ["Chopped walnuts", "117 g"],
        ["Chopped dates", "147 g"],
      ],
    },
    { type: "h2", text: "Three ways to use it" },
    {
      type: "list",
      items: [
        "**For a recipe.** 50 g of almonds in a halwa? Count 42 and put the scale away.",
        "**For guests.** 20 g each is about 10 almonds and 4 cashews. For whole parties, see [how much dry fruit per guest](/blog/dry-fruits-per-wedding-guest).",
        "**To check a pack.** Weigh 100 g and count. If a cashew pack says W240 and you find 70, you got a [smaller size](/blog/cashew-sizes-w180-w240-w320).",
      ],
    },
    { type: "h2", text: "How long does a pack last?" },
    { type: "p", text: "Divide the pack by 30 g. A 250 g pack is about 8 handfuls and a 1 kg pack about 33. One person who eats a handful a day finishes 250 g in about eight days, a family of four in two days. Take the pack that you finish in two or three months at most. Here are [all our nuts with the price of 100 g](/shop/nuts)." },
    { type: "products", slugs: ["kashmiri-mamra-almonds", "premium-cashew-nuts", "kashmiri-walnuts"] },
  ],
  questions: [
    { question: "Is a handful really 30 g?", answer: "For a grown-up's closed hand, roughly. Hands differ. Weigh yours once with almonds, and you have a measure for life." },
    { question: "Why do my almonds come out differently?", answer: "Almonds are sold in many sizes. The usual figure of 1.2 g is from the US food database. Weigh ten of yours and divide by ten." },
  ],
  sources: [
    { title: "Nuts, almonds: weight of one and of a cup", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/170567/nutrients", read: "2026-12-30" },
    { title: "Nuts, walnuts, english: 50 halves in 100 g, 7 nuts in the shell give 28 g", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/170187/nutrients", read: "2026-12-30" },
    { title: "Dates, medjool: weight of one without stone", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/168191/nutrients", read: "2026-12-30" },
    { title: "Dates, deglet noor: weight of one without stone, and of a cup", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/171726/nutrients", read: "2026-12-30" },
    { title: "Cashew specifications: count per kilo", publisher: "Association of Food Industries (AFI)", url: "https://afius.org/wp-content/uploads/2024/05/cashews.pdf", read: "2026-12-30" },
    { title: "Genetic diversity of 23 indigenous almond genotypes, table 2: kernel weights, 2018", publisher: "Indian Journal of Agricultural Sciences", url: "https://epubs.icar.org.in/index.php/IJAgS/article/download/79228/33265/354329", read: "2026-12-30" },
  ],
  related: ["cashew-sizes-w180-w240-w320", "dry-fruits-per-wedding-guest", "nuts-for-exam-tiffin"],
  status: "draft",
};
