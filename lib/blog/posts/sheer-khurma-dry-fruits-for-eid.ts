import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "sheer-khurma-dry-fruits-for-eid",
  title: "Sheer khurma for Eid: how much dry fruit do you need?",
  description:
    "Dates, almonds, cashews and pistachios for 6, 12, 25 or 50 people, with milk and seviyan. A shopping list for Eid 2027 and what to prepare the day before.",
  published: "2027-01-29",
  updated: "2027-01-29",
  topic: "Festivals",
  picture: { src: "/products/dates.jpg", alt: "Drawing of a green bowl filled with shiny dark brown dates" },
  answer:
    "For six people take 1 litre of full-fat milk, 50 g of fine seviyan, 5 to 8 dates, 20 g of almonds, 20 g of cashews and 10 g of pistachios. For 25 people take four times as much: 4 litres of milk, 20 to 32 dates and 85 g each of almonds and cashews. With 250 g of almonds and 250 g of cashews you can serve about 70 guests.",
  body: [
    { type: "p", text: "Sheer means milk and khurma means dates, so those two make the dish. The rest is what your family has always put in. The amounts below come from two well-known recipes, which are close to each other, scaled up for a house full of guests." },
    { type: "h2", text: "Amounts for 6 to 50 people" },
    {
      type: "table",
      caption: "Sheer khurma by number of people, one small bowl each. Rounded to amounts you can measure.",
      head: ["What", "6", "12", "25", "50"],
      rows: [
        ["Full-fat milk", "1 l", "2 l", "4 l", "8 l"],
        ["Fine seviyan", "50 g", "100 g", "210 g", "420 g"],
        ["Dates, large (Medjool)", "5 to 8", "10 to 16", "20 to 32", "40 to 64"],
        ["or dates, small", "8 to 10", "16 to 20", "32 to 40", "64 to 80"],
        ["Almonds (badam)", "20 g", "40 g", "85 g", "170 g"],
        ["Cashews (kaju)", "20 g", "40 g", "85 g", "170 g"],
        ["Pistachios (pista)", "10 g", "20 g", "40 g", "85 g"],
        ["Sugar", "50 g", "100 g", "200 g", "400 g"],
      ],
    },
    { type: "p", text: "Start with less sugar than the table says if your dates are soft and sweet. You can add sugar at the end, but you cannot take it out." },
    { type: "h2", text: "What to buy for 25 guests" },
    {
      type: "list",
      items: [
        "**Almonds:** 85 g, so a 250 g pack leaves plenty for the snack tray.",
        "**Cashews:** 85 g, which is less than a cup. Whole ones look good on top, broken ones do for the pot. [What the sizes mean](/blog/cashew-sizes-w180-w240-w320).",
        "**Dates:** 20 large ones weigh about 500 g, and for a sweet pot take a few more. [Medjool](/product/medjool-dates) keep their shape in hot milk, softer dates melt into it. Both taste right.",
        "**Pistachios, chironji and seviyan:** we do not sell them. A kirana shop has all three.",
      ],
    },
    { type: "h2", text: "The day before" },
    {
      type: "list",
      ordered: true,
      items: [
        "Put the almonds and pistachios in hot water for 30 minutes and rub off the skins. In cold water it takes 4 to 5 hours.",
        "Slice the nuts, let them dry on a cloth, and keep them in a box in the fridge.",
        "Stone the dates and cut them into strips. Look into each one while you do it.",
        "Fry the seviyan in ghee until golden, let them cool and keep them in a closed box.",
      ],
    },
    { type: "p", text: "In the morning you only boil the milk down, fry the nuts for a minute or two in ghee and bring it all together. Add the dates last and on a low flame." },
    {
      type: "note",
      title: "Too thick by the time the guests come?",
      text: "That is normal: seviyan go on drinking milk. Stir in a cup of hot milk just before you serve.",
    },
    { type: "h2", text: "When is Eid in 2027?" },
    { type: "p", text: "The government's holiday list has Eid ul-Fitr on Wednesday, 10 March 2027. The moon decides, so it can move by a day. Order dry fruits a week or two ahead: our parcels take 3 to 7 business days." },
    { type: "products", slugs: ["medjool-dates", "premium-cashew-nuts", "kashmiri-mamra-almonds"] },
  ],
  questions: [
    { question: "Can I make sheer khurma without dates?", answer: "Many homes do, or put a bowl of dates beside it for those who want them. Strictly speaking you then have seviyan kheer, and nobody will send it back." },
    { question: "Which guests should I warn about nuts?", answer: "Ask before you serve. Almonds, cashews and pistachios can cause strong allergic reactions. Keep one small pot without nuts, with its own spoon." },
  ],
  sources: [
    { title: "Sheer Khurma Recipe, serves 6: amounts in grams, soaking the nuts", publisher: "Swasthi's Recipes", url: "https://www.indianhealthyrecipes.com/sheer-khurma-recipe-sheer-korma/", read: "2026-12-31" },
    { title: "Sheer Khurma Recipe, serves 5: amounts in grams, thinning it with milk", publisher: "Dassana's Veg Recipes", url: "https://www.vegrecipesofindia.com/sheer-khurma-recipe-sheer-korma-recipe/", read: "2026-12-30" },
    { title: "List of gazetted holidays 2027: Id-ul-Fitr on 10 March", publisher: "Department of Personnel and Training, copy at Staffnews", url: "https://www.staffnews.in/2026/07/list-of-holidays-for-the-year-2027-gazetted.html", read: "2026-12-31" },
    { title: "Dates, medjool: one date without stone weighs 24 g", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/168191/nutrients", read: "2026-12-31" },
  ],
  related: ["which-dates-for-ramadan", "medjool-dates-grown-in-india", "gujiya-dry-fruits-for-holi"],
  status: "published",
};
