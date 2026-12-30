/** The words on the page of each group. Products, prices and origins are not written here: the page takes them from the shop. */
export interface Guide {
  /** The end of the address, /shop/nuts */
  path: string;
  category: string;
  /** "Nuts". The page adds the kinds that are on sale: "Nuts: almonds and walnuts". */
  name: string;
  /** What the group can hold, with the Indian name that people search for. */
  kinds: { is: RegExp; name: string; local?: string; picture: string }[];
  text: string;
  /** What to look at. `for` keeps a line off the page while no such product is sold. */
  choose: { for?: RegExp; title: string; text: string }[];
  questions: { for?: RegExp; question: string; answer: string }[];
  /** Articles to read next. Drafts are left out by themselves. */
  articles: string[];
}

export const guides: Guide[] = [
  {
    path: "nuts",
    category: "nuts",
    name: "Nuts",
    kinds: [
      { is: /almond/, name: "almonds", local: "badam", picture: "/products/almonds.jpg" },
      { is: /walnut/, name: "walnuts", local: "akhrot", picture: "/products/walnuts.jpg" },
      { is: /cashew/, name: "cashews", local: "kaju", picture: "/products/cashews.jpg" },
    ],
    text: "Side by side: where each comes from, the pack sizes and what 100 g costs.",
    choose: [
      { for: /almond/, title: "Almonds (badam)", text: "Kashmiri and Mamra almonds are small and uneven, and people pick them for the taste. For baking and slicing, large even almonds from California do the same work for less; we do not sell those." },
      { for: /walnut/, title: "Walnuts (akhrot)", text: "Light brown kernels usually taste milder than dark ones. Halves look good in a bowl; for halwa and cakes, broken pieces are just as good." },
      { for: /cashew/, title: "Cashews (kaju)", text: "W240 and W320 are sizes, not qualities. The number says how many whole kernels make one pound, so a smaller number means a bigger cashew." },
      { title: "How much to buy", text: "A handful is about 30 g, so 250 g is about eight handfuls. Take the size you finish in two or three months, and compare packs by the price per 100 g." },
    ],
    questions: [
      { question: "How do I keep nuts fresh in summer?", answer: "In a closed, airtight jar in the fridge. Warmth makes the oil in nuts go stale. At room temperature, nuts keep their taste for a few months, less when it is hot." },
      { question: "Can I buy a small pack first?", answer: "Every product shows its pack sizes. The smallest one is a good way to find out if you like the taste." },
    ],
    articles: ["cashew-sizes-w180-w240-w320", "kashmiri-vs-california-almonds", "kashmiri-chile-california-walnuts", "store-dry-fruits-in-summer", "pieces-in-100-g-of-dry-fruits", "walnuts-in-shell-or-kernels"],
  },
  {
    path: "dried-fruits",
    category: "dried-fruits",
    name: "Dried fruits",
    kinds: [
      { is: /date/, name: "dates", local: "khajur", picture: "/products/dates.jpg" },
      { is: /apricot/, name: "apricots", local: "khurmani", picture: "/products/apricots.jpg" },
      { is: /cherr/, name: "cherries", picture: "/products/cherries.jpg" },
    ],
    text: "Sweet by nature: where they come from, the pack sizes and what 100 g costs.",
    choose: [
      { for: /medjool/, title: "Medjool dates", text: "The big ones: one weighs about 24 g without its stone. Soft and caramel-like, they are filled with nuts or eaten one at a time. For everyday cooking a smaller, cheaper date does the job." },
      { for: /mazafati/, title: "Mazafati dates", text: "Dark, very soft and moist. They are eaten as they are, or mashed into milk and sweets. Keep them in the fridge." },
      { for: /apricot/, title: "Dried apricots (khurmani)", text: "Bright orange apricots have been treated with sulphur dioxide to keep the colour. Untreated ones turn brown. The label names it: look for sulphur dioxide or E220." },
      { for: /cherr/, title: "Dried cherries", text: "Small and tart-sweet. They go well in cakes, muesli and a bowl of mixed nuts." },
      { title: "How much to buy", text: "Take what you finish in a few months. An opened pack keeps best in a closed jar, and in the hot months in the fridge." },
    ],
    questions: [
      { question: "Is there added sugar?", answer: "The label of the pack lists everything that is in it. If you have a question about one product before you buy, write to us." },
      { for: /date/, question: "What is the white film on some dates?", answer: "Often it is the date's own sugar, which comes to the surface as crystals. It melts when you warm the date in your hand. Fluffy spots or a sour smell are mould or spoilage: throw those away." },
      { question: "How do I soften dried fruit that has gone hard?", answer: "Cover it with warm water for ten to twenty minutes, then drain it. Eat it the same day." },
    ],
    articles: ["medjool-dates-grown-in-india", "which-dates-for-ramadan", "sheer-khurma-dry-fruits-for-eid", "why-ladakhi-apricots-are-brown", "store-dry-fruits-in-summer"],
  },
  {
    path: "honey-and-more",
    category: "mixes",
    name: "Honey and more",
    kinds: [
      { is: /honey/, name: "mountain honey", local: "shahad", picture: "/products/honey.jpg" },
      { is: /shilajit/, name: "shilajit", picture: "/products/shilajit.jpg" },
    ],
    text: "Not a dry fruit, but from the mountains too: origin, pack sizes and what 100 g costs.",
    choose: [
      { for: /honey/, title: "Honey (shahad)", text: "Honey that turns thick and grainy has set, which is normal. Stand the closed jar in warm, not boiling, water and it runs again." },
      { for: /shilajit/, title: "Shilajit", text: "A dark resin, not a food for every day. Read the label, and ask a doctor first if you take medicine or are pregnant. It is not for children." },
    ],
    questions: [
      { for: /honey/, question: "Can babies have honey?", answer: "No. Honey is not for children under one year, because it can carry spores that make a baby seriously ill." },
      { for: /honey/, question: "Does honey need the fridge?", answer: "No. A closed jar in a cupboard is enough." },
    ],
    articles: ["how-to-make-kashmiri-kahwa"],
  },
];

const list = new Intl.ListFormat("en-IN", { type: "conjunction" });

/** The title and the search result, from what is on sale today. `sold` holds the addresses of the products. */
export function wordsFor(guide: Guide, sold: string) {
  const kinds = guide.kinds.filter(({ is }) => is.test(sold));
  const names = list.format(kinds.map(({ name }) => name));
  const withLocal = list.format(kinds.map(({ name, local }) => (local ? `${name} (${local})` : name)));
  return {
    title: kinds.length > 0 ? `${guide.name}: ${names}` : guide.name,
    metaTitle: kinds.length > 0 ? `Buy ${names} online in India` : guide.name,
    metaText: `${withLocal ? `${withLocal[0].toUpperCase()}${withLocal.slice(1)}` : guide.name}: origin, pack sizes and price per 100 g compared, with how to choose and how to store. Delivery across India.`,
    pictures: kinds.slice(0, 2).map(({ picture }) => picture),
  };
}
