import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "nuts-for-exam-tiffin",
  title: "Nuts in the exam tiffin: five boxes that make no mess",
  description:
    "Five small tiffin mixes with almonds, walnuts, cashews and dates, counted in pieces, with energy and protein. For the board exams from 16 February.",
  published: "2026-12-30",
  updated: "2026-12-30",
  topic: "Buying guides",
  picture: { src: "/products/walnuts-handful.jpg", alt: "Drawing of a handful of walnut kernels on a wooden table" },
  answer:
    "Pack about 30 g of nuts, which is a small handful: 25 almonds, or 14 walnut halves, or 15 to 20 cashews, and one large date for something sweet. Choose what leaves no crumbs and no sticky fingers, ask about nut allergies first, and try the box on a normal school day before the exam.",
  body: [
    { type: "p", text: "The CBSE board exams of 2027 begin on 16 February, with papers starting at 10:30 in the morning. Class 10 finishes on 9 March and class 12 on 9 April. With the way to the centre, that is a long time since breakfast." },
    { type: "p", text: "We sell nuts, and we will not tell you that a walnut makes anyone cleverer. Nuts suit an exam day for plain reasons. They need no fridge or spoon, they do not leak, and a few are enough." },
    { type: "h2", text: "Five boxes for five papers" },
    {
      type: "table",
      caption: "Each box is worked out from average weights and values in the US food database. The label of your pack is what counts.",
      head: ["Box", "What goes in", "Energy", "Protein"],
      rows: [
        ["Plain", "25 almonds", "About 175 kcal", "6 g"],
        ["Soft", "14 walnut halves", "About 185 kcal", "4 g"],
        ["Mild", "15 cashews, large (30 g)", "About 165 kcal", "5 to 6 g"],
        ["Half and half", "12 almonds, 7 walnut halves", "About 175 kcal", "5 g"],
        ["Sweet end", "12 almonds, 1 Medjool date", "About 150 kcal", "3 to 4 g"],
      ],
    },
    { type: "p", text: "This is a snack beside the usual food and not a meal. A child who is used to parathas should get parathas." },
    { type: "h2", text: "What to leave at home" },
    {
      type: "list",
      items: [
        "**Anything in its shell.** It is loud, and it leaves a pile.",
        "**Salted and spiced mixes.** They make you thirsty and colour the fingers, and then the answer sheet.",
        "**Nuts with chocolate.** February afternoons are warm enough to melt it.",
        "**Dates with the stone in.** Take it out at home and close the date over an almond.",
        "**Anything new.** Exam morning is not the time to find out that someone does not like walnuts.",
      ],
    },
    {
      type: "note",
      title: "Ask about allergies",
      text: "Nuts can cause dangerous reactions in people who are allergic to them. Tell your child not to share the box, and ask the school if nuts are allowed. Whole nuts are not for children under five, so keep the box away from small brothers and sisters.",
    },
    { type: "h2", text: "For the whole exam season" },
    { type: "p", text: "Class 10 sits papers for about three weeks and class 12 for about eight. At 30 g a day on 15 days you need 450 g for one child, so two packs of 250 g or one of 500 g. For a mix, take 250 g of [almonds](/product/kashmiri-mamra-almonds) and 250 g of [walnuts](/product/kashmiri-walnuts). The rest goes into a [jar in the fridge](/blog/store-dry-fruits-in-summer)." },
    { type: "p", text: "Pack all the boxes on Sunday evening. Small steel or plastic boxes with a lid are better than bags, because walnuts crumble. Food is usually for before or after the paper. What may go into the room is decided by the board and the centre, so read the instructions that come with the admit card." },
    { type: "products", slugs: ["kashmiri-mamra-almonds", "kashmiri-walnuts", "premium-cashew-nuts"] },
  ],
  questions: [
    { question: "Soaked or dry almonds for the tiffin?", answer: "Dry. Soaked almonds are wet, spoil within a day in warm weather and stick to each other. Soak them for breakfast at home." },
    { question: "Can I pack roasted nuts?", answer: "Yes, if they are plain. Roast them at home, let them cool fully before you close the box, or they turn soft from their own steam." },
  ],
  sources: [
    { title: "CBSE releases 2027 board exam date sheet; exams begin 16th February", publisher: "Akashvani News, Government of India", url: "https://newsonair.gov.in/cbse-releases-2027-board-exam-date-sheet-exams-begin-16th-february/", read: "2026-12-30" },
    { title: "Nuts, almonds: weight of one, energy, protein", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/170567/nutrients", read: "2026-12-30" },
    { title: "Nuts, walnuts, english: 14 halves weigh 28 g, energy, protein", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/170187/nutrients", read: "2026-12-30" },
    { title: "Nuts, cashew nuts, raw: energy, protein", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/170162/nutrients", read: "2026-12-30" },
    { title: "Dates, medjool: weight of one, energy, protein", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/168191/nutrients", read: "2026-12-30" },
    { title: "Foods to avoid giving babies and young children: whole nuts under 5 years", publisher: "NHS, United Kingdom", url: "https://www.nhs.uk/conditions/baby/weaning-and-feeding/foods-to-avoid-giving-babies-and-young-children/", read: "2026-12-30" },
  ],
  related: ["pieces-in-100-g-of-dry-fruits", "soaked-or-raw-almonds", "store-dry-fruits-in-summer"],
  status: "draft",
};
