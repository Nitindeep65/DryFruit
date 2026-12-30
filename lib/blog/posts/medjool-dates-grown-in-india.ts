import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "medjool-dates-grown-in-india",
  title: "Are Medjool dates grown in India?",
  description:
    "Yes, in the desert districts of Rajasthan. Where Medjool grows in India, since when and how much, and how to see on the pack if your dates are Indian.",
  published: "2026-12-30",
  updated: "2026-12-30",
  topic: "Origins",
  picture: { src: "/products/dates-handful.jpg", alt: "Drawing of three large dark dates on a wooden table" },
  answer:
    "Yes. Medjool is grown in western Rajasthan, above all in Barmer, where farmers planted palms from tissue culture in 2010–11 and picked the first crop in 2014. The amounts are small: in 2020–21 Barmer had 156 hectares of date palms of all kinds. So do not assume that a pack is Indian: the country of origin is on the back.",
  body: [
    { type: "p", text: "Medjool comes from the Tafilalet in Morocco. It has been traded since the 17th century, reached the USA in 1927 and Israel in 1934. That it also ripens in the Thar desert is quite new. We sell [Medjool dates from Rajasthan](/product/medjool-dates), so read this knowing that." },
    { type: "h2", text: "Where in India it grows" },
    {
      type: "table",
      caption: "Date palms in India, from two sources of the Indian Council of Agricultural Research (ICAR)",
      head: ["Place", "What is known"],
      rows: [
        ["Barmer, Rajasthan", "First 11 farmers on 22 hectares in 2010–11. First crop in 2014. 156 hectares in 2020–21, with 150 to 180 tonnes of dates a year, all varieties together"],
        ["Bikaner, Rajasthan", "The Central Institute for Arid Horticulture grows Medjool on its research plots and published a study on its fruit in 2023. A state date farm of 38 hectares is at Khara"],
        ["Jaisalmer, Rajasthan", "State date farm and centre of excellence of 98 hectares at Sagra-Bhojka"],
        ["Kachchh, Gujarat", "India's main date area. The study from Bikaner names it first, before Rajasthan"],
      ],
    },
    { type: "p", text: "ICAR writes that Barmer is the only area in India where Medjool grows well and ripens to the soft stage on the tree. The same council's institute in Bikaner works with Medjool too. So \"mainly Barmer\" is fair, and \"only Barmer\" may be a little proud." },
    { type: "h2", text: "Why the desert suits it" },
    {
      type: "list",
      items: [
        "**Heat.** A date needs a long, hot summer to ripen. Barmer has that.",
        "**Salty water.** Palms stand water that other crops do not.",
        "**An early harvest.** In western Rajasthan the fruit is ready about a month before that of the Gulf countries. ICAR sees an advantage in this when dates are sold abroad.",
        "**Plants.** A palm from a seed is male half of the time and never quite like its mother. Only when palms from tissue culture arrived, 3,432 of them for Barmer in 2010–11, could farmers plant a known variety.",
      ],
    },
    { type: "h2", text: "Indian or imported: how to see it" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Read the back of the pack.** Look for the country of origin. \"Packed in India\" says where the box was filled, not where the date grew.",
        "**Ask for the district.** A seller of Indian Medjool should be able to name it.",
        "**Look at the season.** Dates in Rajasthan are picked in summer. In February they come from storage, which is fine if they were kept cold.",
        "**Do not judge by size.** Medjool is large everywhere: one weighs about 24 g without its stone. Smaller grades exist in every country.",
      ],
    },
    { type: "h2", text: "Does the Indian one taste different?" },
    { type: "p", text: "We looked for a tasting that compares Rajasthan with Israel, Jordan or California, and found none. How long a date hung on the palm and how it was stored change the taste more than the border does. Buy the small pack first." },
    { type: "p", text: "If you want a cheaper date for every evening of Ramadan, Medjool is not it. [Which dates for Ramadan](/blog/which-dates-for-ramadan) compares it with Mazafati and Ajwa." },
    { type: "products", slugs: ["medjool-dates", "kashmiri-walnuts", "kashmiri-mamra-almonds"] },
  ],
  questions: [
    { question: "Is it Medjool, Medjoul or Mejhoul?", answer: "All the same. The name is Arabic and there is no single way to write it in Latin letters. Mejdool and Majhool are the same date as well." },
    { question: "Do Medjool dates need the fridge?", answer: "In an Indian summer, yes. They stay softer and do not turn sour. In winter a closed jar in a cool cupboard is enough for some weeks." },
  ],
  sources: [
    { title: "Plantation of Date Palms Has Changed Fortune of Farmers in Barmer: varieties, numbers of plants, hectares, tonnes", publisher: "Indian Council of Agricultural Research", url: "https://icar.org.in/en/node/5899", read: "2026-12-30" },
    { title: "Study of Medjool dates from the research block of the Central Institute for Arid Horticulture, Bikaner, and where dates grow in India, 2023", publisher: "Horticulturae (MDPI)", url: "https://www.mdpi.com/2311-7524/9/7/784", read: "2026-12-30" },
    { title: "Date Palm Cultivation, chapter I: history of the Medjool variety", publisher: "FAO", url: "https://www.fao.org/4/y4360e/y4360e05.htm", read: "2026-12-30" },
    { title: "Dates, medjool: one date without stone weighs 24 g", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/168191/nutrients", read: "2026-12-30" },
  ],
  related: ["which-dates-for-ramadan", "sheer-khurma-dry-fruits-for-eid", "why-ladakhi-apricots-are-brown"],
  status: "draft",
};
