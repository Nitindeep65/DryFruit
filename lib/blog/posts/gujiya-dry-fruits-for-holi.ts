import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "gujiya-dry-fruits-for-holi",
  title: "Gujiya for Holi: khoya and dry fruits for 25, 50 or 100",
  description:
    "How much maida, khoya, almonds and cashews you need for 25, 50 or 100 gujiya, how fine to chop the nuts, and how many days gujiya keep. For Holi 2027.",
  published: "2027-02-12",
  updated: "2027-02-12",
  topic: "Festivals",
  picture: { src: "/moments/mithai.jpg", alt: "Drawing of white sweets topped with almonds on a golden plate, a bowl of cashews behind it" },
  answer:
    "For 25 gujiya take about 380 g of maida, 300 g of khoya, 12 almonds, 12 cashews and 15 pistachios. For 50, double it. If you like them large and well filled, plan a third more. Chop the nuts to the size of rice grains, because long pieces tear the dough.",
  body: [
    { type: "p", text: "Most gujiya recipes make 12 to 17 pieces. Holi at home needs 50. We took two published recipes, worked out the amounts per piece and scaled them." },
    { type: "h2", text: "Amounts for 25, 50 and 100 gujiya" },
    {
      type: "table",
      caption: "Based on a recipe for 16 to 17 gujiya with 250 g of maida. Rounded.",
      head: ["What", "25", "50", "100"],
      rows: [
        ["Maida, or half atta", "380 g", "760 g", "1.5 kg"],
        ["Khoya (mawa), unsweetened", "300 g", "600 g", "1.2 kg"],
        ["Almonds (badam)", "12", "24", "50"],
        ["Cashews (kaju)", "12", "24", "50"],
        ["Pistachios (pista)", "15", "30", "60"],
        ["Dry coconut, grated", "40 g", "75 g", "150 g"],
        ["Ghee for the dough", "90 ml", "180 ml", "360 ml"],
      ],
    },
    { type: "p", text: "The second recipe makes 12 larger gujiya from 245 g of flour and 200 to 220 g of khoya, with 10 almonds, 10 cashews and 10 pistachios. That is about a third more flour and two fifths more khoya for each piece. So decide on the size first: make one, look at it, then portion the rest." },
    { type: "p", text: "The nuts weigh little. For 100 gujiya you need about 60 g of almonds and 75 to 100 g of cashews, so [the smallest pack of each](/shop/nuts) is more than enough. What is left goes into the thandai." },
    { type: "h2", text: "Chopping and roasting the nuts" },
    {
      type: "list",
      items: [
        "**Fine, not powder.** Pieces the size of rice grains stay crunchy and do not poke through.",
        "**Roast first.** One or two minutes in half a spoon of ghee on a low flame, until they smell nutty.",
        "**Let everything cool.** Warm filling melts the ghee in the dough, and the edge opens in the oil.",
        "**Raisins sparingly.** Half a spoon for 12 gujiya is plenty. They puff up and burst.",
        "**Broken cashews are fine.** Nobody sees whole ones inside. [Which cashew size for what](/blog/cashew-sizes-w180-w240-w320).",
      ],
    },
    { type: "h2", text: "How long gujiya keep" },
    { type: "p", text: "Let them cool fully and close them in a tin. The recipe we scaled gives 3 days at room temperature and 10 days in the fridge, and says to warm them in the oven to make them crisp again. March can already be hot, so with khoya inside, choose the fridge." },
    { type: "h2", text: "When is Holi in 2027?" },
    { type: "p", text: "The government's holiday list has Holi on Tuesday, 23 March 2027, with Holika Dahan the evening before. If you fry at the weekend of 20 and 21 March, the gujiya are three days old at most. Our parcels take 3 to 7 business days, so order by about 10 March." },
    { type: "products", slugs: ["premium-cashew-nuts", "kashmiri-mamra-almonds"] },
  ],
  questions: [
    { question: "Can I bake them instead of frying?", answer: "Yes. The second recipe bakes them for 20 to 30 minutes at 200 °C until golden. They come out drier and more like a biscuit. Brush them with ghee before they go in." },
    { question: "Why do my gujiya open in the oil?", answer: "Usually there is too much filling, air inside, or a dry edge. Fill them half full, wet the edge, press it twice, and fry on a low to medium flame." },
  ],
  sources: [
    { title: "Gujiya Recipe, makes 16 to 17: amounts in grams, storage", publisher: "Swasthi's Recipes", url: "https://www.indianhealthyrecipes.com/gujiya/", read: "2026-12-31" },
    { title: "Gujiya Recipe (Fried & Baked), makes 12: amounts in grams, baking", publisher: "Dassana's Veg Recipes", url: "https://www.vegrecipesofindia.com/gujiya-recipe-fried-baked-gujiya/", read: "2026-12-30" },
    { title: "List of gazetted holidays 2027: Holi on 23 March", publisher: "Department of Personnel and Training, copy at Staffnews", url: "https://www.staffnews.in/2026/07/list-of-holidays-for-the-year-2027-gazetted.html", read: "2026-12-31" },
  ],
  related: ["cashew-sizes-w180-w240-w320", "sheer-khurma-dry-fruits-for-eid", "store-dry-fruits-in-summer"],
  status: "published",
};
