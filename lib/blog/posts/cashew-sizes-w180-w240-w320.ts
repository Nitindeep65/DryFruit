import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "cashew-sizes-w180-w240-w320",
  title: "W180, W240 or W320: which cashew size should you buy?",
  description:
    "The number on a kaju pack is a size, not a quality. How many cashews are in 100 g of W180, W210, W240, W320 and W450, and which one suits gifts or cooking.",
  published: "2026-12-31",
  updated: "2026-12-31",
  topic: "Buying guides",
  picture: { src: "/products/cashews.jpg", alt: "Drawing of a bowl filled with whole pale cashews" },
  answer:
    "W stands for whole, and the number says how many cashews make about one pound (454 g), so a smaller number means a bigger cashew. W180 is the largest, W320 the everyday size. For a gift take W180 or W210, for a snack bowl W240, and for cooking W320 or broken pieces, which cost less and taste the same in a gravy.",
  body: [
    { type: "p", text: "Kaju packs in India carry codes such as W240 or W320, and shops like to use them as if they were marks at school. They are not. The code tells you two things: the cashew is whole, and how big it is." },
    { type: "h2", text: "How many cashews are in 100 g?" },
    {
      type: "table",
      caption: "Whole cashew sizes. The counts per kilo are those of the Association of Food Industries (USA); pieces in 100 g and the weight of one are worked out from them.",
      head: ["Size", "Per kilo", "In 100 g", "One weighs"],
      rows: [
        ["W180", "266 to 395", "27 to 40", "2.5 to 3.8 g"],
        ["W210", "395 to 465", "40 to 47", "2.2 to 2.5 g"],
        ["W240", "485 to 530", "49 to 53", "About 2 g"],
        ["W320", "660 to 706", "66 to 71", "About 1.5 g"],
        ["W450", "880 to 990", "88 to 99", "About 1 g"],
      ],
    },
    { type: "p", text: "So three W240 cashews weigh about as much as four W320. In a hand you see the difference. In a kheer you do not." },
    { type: "h2", text: "Check the size at home in two minutes" },
    {
      type: "list",
      ordered: true,
      items: [
        "Weigh 100 g of cashews on a kitchen scale.",
        "Count the whole ones. A cashew counts as whole if no more than an eighth of it is missing.",
        "Compare with the table. About 50 means W240, about 70 means W320.",
      ],
    },
    { type: "p", text: "A few more or fewer are normal. The American trade rules allow 10% of the weight in smaller sizes, and 10% broken ones among the wholes. If you count 70 in a pack sold as W240, write to the seller." },
    { type: "h2", text: "What the number does not tell you" },
    {
      type: "list",
      items: [
        "**Colour.** The trade sorts it separately. First quality is white, pale ivory or light yellow. \"Scorched\" is the second quality: light brown from too much heat in the factory.",
        "**Freshness.** A large cashew can be old. Look for the packing date, and taste one: a sharp, unpleasant taste means the oil has turned.",
        "**Where it grew.** The code says nothing about the country. Ask, if it matters to you.",
      ],
    },
    { type: "h2", text: "Which size for what" },
    {
      type: "table",
      caption: "Our view, by use",
      head: ["Use", "Take", "Why"],
      rows: [
        ["Gift box, wedding tray", "W180 or W210", "Size is what people see first"],
        ["Snack bowl, roasting at home", "W240 or W320", "Even pieces roast evenly"],
        ["On top of kheer, halwa, pulao", "W320", "Smaller ones spread better"],
        ["Kaju katli, gravies, cashew paste", "Broken pieces", "They are ground anyway. Splits are marked S, butts B"],
        ["Baking", "W320 or pieces", "You chop them in any case"],
      ],
    },
    { type: "p", text: "The name of [our cashews](/product/premium-cashew-nuts) says which size they are. If you only cook with cashews, broken pieces are the better buy. We do not sell those." },
    { type: "h2", text: "Comparing two prices fairly" },
    { type: "p", text: "Compare the price of 100 g, and only between packs of the same size. A cheap \"W240\" can hold W320, and that is where counting helps. If a pack names no size, count it once, and you know for the next time. How many almonds and walnuts make 100 g is in [this table of counts](/blog/pieces-in-100-g-of-dry-fruits)." },
    { type: "products", slugs: ["premium-cashew-nuts", "kashmiri-mamra-almonds", "kashmiri-walnuts"] },
  ],
  questions: [
    { question: "Is W180 better in taste than W320?", answer: "The size alone does not change the taste. Roasting, age and storage do. Buy the larger one for its look, not for its flavour." },
    { question: "Why is it counted per pound in India?", answer: "Cashews have been traded between countries for a long time, and the trade kept the pound (454 g). Indian packs use the same codes." },
  ],
  sources: [
    { title: "Cashew specifications: count per kilo and pound for each size, colour classes, what counts as whole, tolerances", publisher: "Association of Food Industries (AFI)", url: "https://afius.org/wp-content/uploads/2024/05/cashews.pdf", read: "2026-12-31" },
    { title: "Cashew processing: whole kernels are sorted by the number of kernels in one pound", publisher: "Tamil Nadu Agricultural University", url: "https://agritech.tnau.ac.in/horticulture/horti_plantation%20crops_cashewnut.html", read: "2026-12-31" },
    { title: "Nuts: Safe Methods for Home Gardeners to Harvest, Store, and Enjoy: rancid nuts have a sharp flavour", publisher: "University of California", url: "https://ucfoodsafety.ucdavis.edu/files/48870.pdf", read: "2026-12-31" },
  ],
  related: ["pieces-in-100-g-of-dry-fruits", "dry-fruits-per-wedding-guest", "store-dry-fruits-in-summer"],
  status: "published",
};
