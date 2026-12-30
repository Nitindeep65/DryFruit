import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "soaked-or-raw-almonds",
  title: "Soaked or raw almonds: what really changes?",
  description:
    "Bhige badam are softer and peel easily. Three studies measured what else happens overnight. How to soak almonds, for how long, and when raw is better.",
  published: "2027-01-22",
  updated: "2027-01-22",
  topic: "Storing and cooking",
  picture: { src: "/products/almonds-handful.jpg", alt: "Drawing of a handful of brown almonds on a wooden table" },
  answer:
    "Soaking makes almonds softer, milder and easy to peel. It does not turn them into a different food: in lab tests a night in water changed the phytate in almonds only a little, and people liked whole soaked and whole dry almonds equally well. So soak them if you like them soft, and eat them dry if you like the crunch.",
  body: [
    { type: "p", text: "In many Indian homes the day starts with five or seven bhige badam, peeled by someone who got up earlier. We sell almonds and would like to tell you that this is magic. We looked for studies that measured it instead." },
    { type: "h2", text: "What the studies found" },
    {
      type: "table",
      caption: "Three studies on soaked almonds and other nuts. Phytate is a substance in seeds that binds minerals such as iron and zinc.",
      head: ["Study", "What was done", "Result"],
      rows: [
        ["European Journal of Nutrition, 2018", "76 people ate 30 g of almonds a day: whole or sliced, soaked or dry, 12 days each", "Whole soaked and whole dry were liked the same. Sliced soaked ones were liked least"],
        ["Food Chemistry, 2020", "Almonds, hazelnuts, peanuts and walnuts soaked for 4 or 12 hours", "Phytate moved between −12% and +10%. Some minerals went into the water"],
        ["Journal of the Science of Food and Agriculture, 2019", "Almonds soaked for up to 24 hours", "Phytate fell by 4.75%, and only after 24 hours"],
      ],
    },
    { type: "p", text: "The authors of the second study say their work does not support the claim that soaking makes more nutrients available. Research on grains and pulses is different: there, soaking does lower phytate. That may be where the idea came from. And in the first study people noted a little more wind on the days with whole soaked almonds, not less." },
    { type: "h2", text: "What does change" },
    {
      type: "list",
      items: [
        "**Bite.** The kernel takes up water and turns from crisp to tender. That helps anyone who finds dry almonds hard to chew.",
        "**Skin.** It slips off between two fingers. The brown skin is what tastes slightly bitter, so peeled almonds are milder.",
        "**Grinding.** Soft almonds make a smooth paste for badam milk, kheer or korma.",
        "**Keeping.** A wet almond is a fresh food. It lasts a day in the fridge, not months.",
      ],
    },
    { type: "h2", text: "How to soak almonds" },
    {
      type: "list",
      ordered: true,
      items: [
        "Rinse the almonds and put them in a bowl with twice as much drinking water.",
        "Cover the bowl and leave it for 8 to 12 hours. In summer put it in the fridge, because warm water with food in it turns fast.",
        "Pour the water away, rinse, and press each almond between thumb and finger. The skin comes off.",
        "Eat them the same day. If the water smells sour or feels slimy, throw them away.",
      ],
    },
    {
      type: "note",
      title: "Forgot to soak them?",
      text: "Pour hot water over them and wait 30 minutes. That is the way sheer khurma recipes do it, and the skins come off almost as well.",
    },
    { type: "h2", text: "When dry is better" },
    { type: "p", text: "For the tiffin, for travel and for baking, leave them dry. They keep, they do not stick, and they brown in the oven. For chopping on top of a dessert, soaked almonds cut into cleaner slivers, but pat them dry first." },
    { type: "p", text: "Which almonds? Small Kashmiri ones take longer to peel, since there are more of them in 100 g. The large Californian ones are quicker. We compare both in [Kashmiri or California almonds](/blog/kashmiri-vs-california-almonds), and [ours are here](/product/kashmiri-mamra-almonds)." },
    { type: "p", text: "Do not give whole almonds to children under five, soaked or not: they can choke on them. Grind them instead." },
    { type: "products", slugs: ["kashmiri-mamra-almonds", "kashmiri-walnuts"] },
  ],
  questions: [
    { question: "Should I drink the soaking water?", answer: "There is no reason to. It holds a little of what came out of the skins, also dust, and it tastes flat. Water your plants with it." },
    { question: "Do walnuts and cashews need soaking too?", answer: "Need, no. Cashews are soaked for half an hour to grind them into a smooth gravy. Walnuts lose some of the bitterness of their thin skin in water. Both are fine dry." },
  ],
  sources: [
    { title: "The effects of 'activating' almonds on consumer acceptance and gastrointestinal tolerance, 2018 (summary)", publisher: "European Journal of Nutrition, via Europe PMC", url: "https://europepmc.org/article/MED/28956139", read: "2026-12-31" },
    { title: "Does 'activating' nuts affect nutrient bioavailability? 2020 (summary)", publisher: "Food Chemistry", url: "https://doi.org/10.1016/j.foodchem.2020.126529", read: "2026-12-31" },
    { title: "Determination of d-myo-inositol phosphates in 'activated' raw almonds, 2019 (summary)", publisher: "Journal of the Science of Food and Agriculture, via Europe PMC", url: "https://europepmc.org/article/MED/29808577", read: "2026-12-31" },
    { title: "Sheer khurma recipe: nuts in hot water for 30 minutes to remove the skin", publisher: "Swasthi's Recipes", url: "https://www.indianhealthyrecipes.com/sheer-khurma-recipe-sheer-korma/", read: "2026-12-31" },
    { title: "Foods to avoid giving babies and young children: whole nuts under 5 years", publisher: "NHS, United Kingdom", url: "https://www.nhs.uk/conditions/baby/weaning-and-feeding/foods-to-avoid-giving-babies-and-young-children/", read: "2026-12-31" },
  ],
  related: ["kashmiri-vs-california-almonds", "nuts-for-exam-tiffin", "pieces-in-100-g-of-dry-fruits"],
  status: "published",
};
