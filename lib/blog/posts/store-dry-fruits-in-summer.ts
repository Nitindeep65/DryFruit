import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "store-dry-fruits-in-summer",
  title: "How to store dry fruits in the Indian summer and monsoon",
  description:
    "Fridge, freezer or cupboard? How long almonds, walnuts, cashews and dried fruit keep at each temperature, and how to stop them going soft or stale.",
  published: "2027-02-26",
  updated: "2027-02-26",
  topic: "Storing and cooking",
  picture: { src: "/products/group-nuts.jpg", alt: "Drawing of three bowls with almonds, walnuts and cashews" },
  answer:
    "Keep nuts in an airtight jar in the fridge from about March to October. Shelled almonds and walnuts hold their quality there for about a year, but only a few months in a warm kitchen. Dried fruit keeps about six months at 27 °C and longer when cooler. Heat turns the oil in nuts stale, and damp air brings softness and mould.",
  body: [
    { type: "p", text: "Two things spoil dry fruits here: heat before the rains and damp air during them. A steel dabba on the shelf handles neither. A tight jar in the fridge handles both." },
    { type: "h2", text: "How long they keep" },
    {
      type: "table",
      caption: "Storage times. Nuts: University of California. Dried fruit: US National Center for Home Food Preservation, for fruit dried at home.",
      head: ["What", "Room temperature", "Fridge, 4 °C or less", "Freezer, −18 °C"],
      rows: [
        ["Almonds, no shell", "A few months, less when warm", "1 year", "1 year or more"],
        ["Walnuts, no shell", "A few months, less when warm", "1 year", "2 years or more"],
        ["Pistachios", "A few months, less when warm", "1 year", "3 years"],
        ["Most dried fruit", "1 year at 16 °C, 6 months at 27 °C", "Longer than on the shelf", "Longer still"],
      ],
    },
    { type: "p", text: "Cashews are not in that table. They are rich in oil too, so we treat them like almonds. The date on your pack comes first: these times are for well-dried, sound nuts, and nobody knows how warm yours were on the way to you." },
    { type: "h2", text: "The right way, step by step" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Move them into glass** or a hard plastic box with a tight lid. An opened pouch with a clip is not tight.",
        "**Use small jars.** Each time a jar opens, new air and damp get in. One jar for the week, the rest stays closed.",
        "**Put them in the fridge away from onion and garlic.** Shelled nuts take on smells.",
        "**Let the big jar warm up before you open it.** Water from the air settles on anything cold. Ten minutes on the counter are enough for a small jar.",
        "**Write the date on the lid**, and use the oldest first.",
      ],
    },
    { type: "h2", text: "During the monsoon" },
    { type: "p", text: "Almonds that bend instead of snapping have taken up water. If they still smell and taste right, spread them on a tray in the oven at a low heat, let them cool fully, and close them in a dry jar. Do not do this with walnuts: above 43 °C they lose quality, says the University of California. Warm nuts in a closed jar sweat, and then you have made it worse. If you see fluff or smell cellar, throw them away. Do not wipe mould off and eat the rest." },
    { type: "h2", text: "Dates, apricots and honey" },
    {
      type: "list",
      items: [
        "**Soft dates** belong in the fridge all year. In warmth they can start to ferment and smell sour. More on that in [which dates for Ramadan](/blog/which-dates-for-ramadan).",
        "**Dried apricots and cherries** can stand in a cool cupboard in winter. In summer give them a jar in the fridge.",
        "**Honey** does not need the fridge. Keep the lid closed.",
      ],
    },
    { type: "h2", text: "How to tell that a nut has gone stale" },
    { type: "p", text: "Smell first, then taste one. Stale nuts are sharp and bitter at the back of the tongue, a little like old paint or oil. The University of California says that rancid nuts are not unsafe but taste unpleasant. So this is about taste, while mould is about safety." },
    {
      type: "note",
      title: "Small insects in the jar?",
      text: "Room temperature helps insects grow. Throw away what they have been in. For nuts from your own tree, 48 hours at −18 °C kill the insects and their eggs, says the University of California.",
    },
    { type: "p", text: "The simplest trick is to buy less. A 250 g pack of [walnuts](/product/kashmiri-walnuts) or [almonds](/product/kashmiri-mamra-almonds) is about eight handfuls. If that takes your home a month, a bigger pack in May saves no money when half of it goes stale." },
    { type: "products", slugs: ["kashmiri-walnuts", "kashmiri-mamra-almonds", "premium-cashew-nuts"] },
  ],
  questions: [
    { question: "Can I freeze nuts and take out a few at a time?", answer: "Yes. Freeze them in small bags or boxes, so that only what you need warms up. Close the rest again at once. Nuts hold little water, so they do not go hard like fruit." },
    { question: "Do walnuts keep longer in the shell?", answer: "In the fridge the table gives the same time for both, about a year. The shell does protect against smells and knocks, so in a cupboard it helps." },
  ],
  sources: [
    { title: "Nuts: Safe Methods for Home Gardeners to Harvest, Store, and Enjoy (publication 8407), table 1 and pages 11 to 13", publisher: "University of California", url: "https://ucfoodsafety.ucdavis.edu/files/48870.pdf", read: "2026-12-31" },
    { title: "Packaging and Storing Dried Foods: 1 year at 60 °F, 6 months at 80 °F, damp and mould", publisher: "National Center for Home Food Preservation, USA", url: "https://nchfp.uga.edu/how/dry/drying-general/packaging-and-storing-dried-foods/", read: "2026-12-31" },
  ],
  related: ["how-to-detect-adulterated-dry-fruits", "pieces-in-100-g-of-dry-fruits", "walnuts-in-shell-or-kernels"],
  status: "published",
};
