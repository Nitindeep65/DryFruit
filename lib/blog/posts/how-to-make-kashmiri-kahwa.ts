import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "how-to-make-kashmiri-kahwa",
  title: "How to make Kashmiri kahwa at home",
  description:
    "Kahwa for four in 15 minutes: green tea, saffron, cardamom, cinnamon and sliced almonds. Exact amounts, the one mistake that makes it bitter, and swaps.",
  published: "2026-12-30",
  updated: "2026-12-30",
  topic: "Storing and cooking",
  picture: { src: "/moments/kahwa.jpg", alt: "Drawing of a glass of golden kahwa with almonds, beside a copper samovar, cinnamon and green cardamom" },
  answer:
    "Simmer 600 ml of water with crushed cardamom, cinnamon and saffron for three minutes. Take it off the heat, add one level teaspoon of green tea and wait three minutes, then strain it over sliced almonds. Boiling the leaves makes kahwa bitter, so the tea goes in last. This makes four small cups.",
  recipe: {
    makes: "4 small cups",
    prepMinutes: 5,
    cookMinutes: 10,
    ingredients: [
      "600 ml water",
      "1 level teaspoon Kashmiri green tea leaves, or another mild green tea",
      "4 green cardamom pods (elaichi)",
      "1 stick of cinnamon (dalchini), about 5 cm",
      "2 cloves (laung), if you like",
      "10 to 12 strands of saffron (kesar)",
      "8 almonds (badam)",
      "2 to 4 teaspoons honey or sugar, to taste",
    ],
    steps: [
      { name: "Slice the almonds", text: "Cut them lengthwise into thin slivers and put them into the cups." },
      { name: "Crush the spices", text: "Press the cardamom pods open and break the cinnamon in two." },
      { name: "Simmer", text: "Bring the water to a boil with the cardamom, cinnamon, cloves and half of the saffron. Let it simmer gently for 3 minutes." },
      { name: "Add the tea off the heat", text: "Switch off the flame, wait a minute, stir in the tea leaves, cover and leave for 3 minutes." },
      { name: "Strain and sweeten", text: "Pour through a fine strainer into the cups. Add honey or sugar and the rest of the saffron, and drink it hot." },
    ],
  },
  body: [
    { type: "p", text: "Kahwa is the green tea of Kashmir, golden from saffron and served with almonds. It is a drink for guests and for cold evenings, and every home has its own version. The amounts here follow two published recipes, one in the magazine Saveur and one on Dassana's Veg Recipes." },
    { type: "h2", text: "Why kahwa turns bitter" },
    { type: "p", text: "Green tea leaves give off bitterness when they boil or stand too long. Dassana Amit steeps them for two to three minutes in water of about 80 °C, which is water that has stopped bubbling for a minute or two. Saveur's recipe, from the chef Romy Gill, brings everything to a boil together and strains it at once. Both work. What does not work is a long boil with the leaves in the pot." },
    { type: "h2", text: "What you can change" },
    {
      type: "table",
      caption: "Swaps, and what they do to the cup",
      head: ["Instead of", "Take", "What changes"],
      rows: [
        ["Saffron", "Nothing", "Paler and less fragrant, but still a good spiced tea"],
        ["Almonds", "Chopped walnuts", "Softer and a little earthy"],
        ["Honey", "Sugar", "The spices stand out more"],
        ["Cinnamon", "A small piece of dry ginger", "Sharper"],
        ["Kashmiri tea", "Any plain green tea", "Often stronger, so steep it for 2 minutes"],
      ],
    },
    { type: "p", text: "Dried rose petals are a common addition. Milk is not: the pink, salty milk tea of Kashmir is noon chai, a different drink." },
    { type: "h2", text: "Kahwa for guests" },
    { type: "p", text: "For 20 small cups take 3 litres of water, 5 level teaspoons of tea, 20 cardamom pods, 5 sticks of cinnamon and about 40 almonds. Simmer the spices an hour ahead, and add the tea just before you serve. A thermos keeps it hot, but only after straining." },
    { type: "p", text: "We sell the [almonds](/product/kashmiri-mamra-almonds) but neither the tea nor saffron. Real saffron is costly, so buy one gram from a seller who names the grower and the grade, rather than ten grams of something cheap." },
    { type: "p", text: "Honey is not for children under one year. For a table with nuts for everyone, see [how much dry fruit to buy per guest](/blog/dry-fruits-per-wedding-guest)." },
    { type: "products", slugs: ["kashmiri-mamra-almonds", "kashmiri-walnuts", "kashmiri-wild-mountain-honey"] },
  ],
  questions: [
    { question: "Does kahwa contain caffeine?", answer: "Yes, a little, because it is made with green tea. For a cup without caffeine, leave the tea out and simmer the spices for five minutes instead." },
    { question: "Can I make it in a normal pan?", answer: "Yes. The copper samovar keeps the tea hot at a gathering. For four cups, a small pan with a lid does the same." },
  ],
  sources: [
    { title: "Kahwa (Kashmiri Spiced Honey Tea), recipe by Romy Gill, serves 4", publisher: "Saveur", url: "https://www.saveur.com/drink/kashmiri-kahwa-tea-recipe/", read: "2026-12-30" },
    { title: "Kashmiri Kahwa Recipe: amounts, and steeping at 80 to 82 °C", publisher: "Dassana's Veg Recipes", url: "https://www.vegrecipesofindia.com/kahwa-tea/", read: "2026-12-30" },
    { title: "Foods to avoid giving babies and young children: honey", publisher: "NHS, United Kingdom", url: "https://www.nhs.uk/conditions/baby/weaning-and-feeding/foods-to-avoid-giving-babies-and-young-children/", read: "2026-12-30" },
  ],
  related: ["soaked-or-raw-almonds", "kashmiri-vs-california-almonds", "store-dry-fruits-in-summer"],
  status: "draft",
};
