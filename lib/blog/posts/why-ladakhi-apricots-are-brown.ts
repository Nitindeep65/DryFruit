import { SHOP } from "../../shop-facts";
import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "why-ladakhi-apricots-are-brown",
  title: "Why are Ladakhi dried apricots brown and not orange?",
  description:
    "Sun drying turns apricots brown. Bright orange ones were usually treated with sulphur dioxide (E220). What the label must say, and how to use each.",
  published: "2026-12-30",
  updated: "2026-12-30",
  topic: "Origins",
  picture: { src: "/products/apricots.jpg", alt: "Drawing of a green bowl filled with orange dried apricots, a few more lying beside it" },
  answer:
    "Dried in the open sun, an apricot loses its orange and turns dark brown. Bright orange dried apricots have usually been treated with sulphur dioxide (E220 or INS 220), which stops the browning while they dry. Colour is only a hint, though: the ingredients on the pack tell you which kind you have.",
  body: [
    {
      type: "p",
      text: "In Ladakh the fruit is traditionally washed and spread on the roof to dry. Two authors writing in the Daily Excelsior call the dark colour the main drawback of this method, and add that farmers there also use sulphur dioxide and polyhouse driers to avoid it. So \"from Ladakh\" does not by itself mean \"untreated\". A brown khurmani is not a spoiled one either.",
    },
    { type: "h2", text: "What sulphur dioxide does" },
    {
      type: "p",
      text: "Sulphur dioxide is a preservative. A study that followed dried apricots for 379 days found that it holds back browning mainly during drying, not during storage. That is why an orange apricot can still darken in the cupboard, above all in a warm one.",
    },
    { type: "h2", text: "Brown and orange side by side" },
    {
      type: "table",
      caption: "Untreated and sulphured dried apricots. The water limits are from the Indian food standard.",
      head: ["What to look at", "Sun-dried, untreated", "Treated with sulphur dioxide"],
      rows: [
        ["Colour", "Light to dark brown", "Yellow-orange to deep orange"],
        ["Taste", "Sweeter, less like the fresh fruit", "More like the fresh fruit, tart or sweet by variety"],
        ["Feel", "Often firm, needs soaking", "Often softer, ready to eat"],
        ["Water allowed", "Up to 20%", "Up to 25%"],
        ["Ingredients line", "Apricots only", "Apricots, preservative (sulphur dioxide or INS 220)"],
      ],
    },
    {
      type: "p",
      text: "The taste line comes from a tasting by America's Test Kitchen. The testers also found that the variety changed the taste more than the sulphur did. One British shop finds the brown ones more \"apricoty\", so try both and trust your own tongue.",
    },
    { type: "h2", text: "What the Indian rules say" },
    {
      type: "list",
      items: [
        "**It is allowed, up to a limit.** FSSAI permits up to 2,000 mg of sulphur dioxide left in each kilo of dried apricots. For most other dried fruit the limit is 1,000 mg.",
        "**The preservative must be named.** The ingredients list has to show the kind of additive with its name or its INS number.",
        "**Sulphite has its own line.** From 10 mg per kilo, the label must declare it with the allergens, as \"Contains sulphite\".",
        "**The style must be named**, such as whole with the stone, whole without the stone, or halves.",
      ],
    },
    { type: "h2", text: "How to read the pack" },
    {
      type: "list",
      ordered: true,
      items: [
        "Find the ingredients. Look for \"sulphur dioxide\", \"sulphite\", \"metabisulphite\" or a number from 220 to 228, with INS or E in front.",
        "Find the word \"Contains\" near the ingredients and see if sulphite is named.",
        "If the fruit is bright orange and the pack names no preservative, ask the seller. The colour and the label do not fit together.",
        "If you buy loose from an open sack, there is no label to read. Ask if the fruit was treated, and do not rely on colour alone.",
      ],
    },
    {
      type: "note",
      title: "If you are sensitive to sulphite",
      text: "The food authority of Australia and New Zealand says that some sulphite-sensitive people, many of whom also have asthma, may react with allergy-like symptoms. Read the label every time and ask your doctor. Do not count on soaking to remove it.",
    },
    { type: "h2", text: "Halman and Raktsey Karpo" },
    {
      type: "p",
      text: "Two names come up often. **Halman** is the variety that is generally dried and sold, according to a 2026 study from Ladakh that has not been peer reviewed yet. **Raktsey Karpo** means \"white seed stone\". Its stone is white where other apricots have a brown one, and its kernel is sweet. The growers' own description says it is mostly eaten fresh.",
    },
    {
      type: "p",
      text: "\"Ladakh Raktsey Karpo Apricot\" is a registered GI, number [729](https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/729), with a certificate of 6 December 2022. It covers this one variety from named parts of Leh and Kargil, not every apricot from Ladakh. What such an entry does and does not tell you is in [our article on GI tags](/blog/what-gi-tag-means-for-walnuts).",
    },
    { type: "h2", text: "How to soak and use each" },
    {
      type: "list",
      items: [
        "**Brown, firm ones:** rinse them, cover them well with water and leave them overnight in the fridge. Eat them soft for breakfast, or simmer them slowly in the soaking water for khubani ka meetha. Take out the stones first if they are still inside.",
        "**Orange, soft ones:** eat them as they are, or cut them into cake, pulao and muesli. Half an hour in warm water is enough if they feel dry.",
        "**In a sweet dish,** brown apricots make the syrup darker. Taste before you add sugar.",
        "**Keep both** closed, cool and dry. In the Ladakh study dried Halman kept its colour and taste better in a cold, dry place than in a warm, humid climate.",
      ],
    },
    {
      type: "note",
      title: "About the apricots we sell",
      text: `Ours come from Kargil in Ladakh. The picture above is a drawing and shows them orange. We have not yet confirmed if they were treated with sulphur dioxide, so we do not call them untreated, and we do not name a variety. Read the ingredients on the pack. If you must avoid sulphite, write to ${SHOP.email} before you order.`,
    },
    { type: "products", slugs: ["kashmiri-dried-apricots"] },
  ],
  questions: [
    {
      question: "Are brown apricots old apricots?",
      answer: "Not for that reason. Sun-dried fruit is brown from the start. Judge age by the packing date, the smell and the feel: a sour or musty smell, or any mould, means throw it away.",
    },
    {
      question: "Is E220 the same as INS 220?",
      answer: "Yes. Both numbers stand for sulphur dioxide. Indian labels use INS, European ones use E.",
    },
  ],
  sources: [
    { title: "Ladakhi apricot, by Konchok Dorjey and Tsewang Rinchen, 6 April 2012: roof drying, dark brown colour, sulphur dioxide in Ladakh", publisher: "Daily Excelsior", url: "https://www.dailyexcelsior.com/news/archive/ladakhi-apricot", read: "2026-12-30" },
    { title: "Effect of SO2 on sugars and browning in dried apricots during storage, 2018 (summary)", publisher: "Journal of the Science of Food and Agriculture, via Europe PMC", url: "https://europepmc.org/article/MED/29602168", read: "2026-12-30" },
    { title: "Food Products Standards and Food Additives Regulations, 2011, version of 2 February 2023: 2.3.53 Dried apricots, table 4 and note 135", publisher: "FSSAI", url: "https://fssai.gov.in/upload/uploadfiles/files/Comp_Food.pdf", read: "2026-12-30" },
    { title: "Labelling and Display Regulations, 2020, version of 4 December 2026: additives and allergens", publisher: "FSSAI", url: "https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling_Display_Version_IX_04_12_2026.pdf", read: "2026-12-30" },
    { title: "Sulphite: who may react, numbers 220 to 228", publisher: "Food Standards Australia New Zealand", url: "https://www.foodstandards.gov.au/consumer/additives/sulphite", read: "2026-12-30" },
    { title: "Does apricot origin matter? A tasting", publisher: "America's Test Kitchen", url: "https://www.americastestkitchen.com/how_tos/8356-does-apricot-origin-matter", read: "2026-12-30" },
    { title: "Dried apricots: orange and dark ones", publisher: "Healthy Supplies, a British shop", url: "https://healthysupplies.co.uk/gp/swvgdtt/your-account/dried-apricots-nutritional-information.html", read: "2026-12-30" },
    { title: "Packaging and storage of dried apricot cv. Halman of Ladakh, 2026 (preprint, summary)", publisher: "Research Square", url: "https://www.researchsquare.com/article/rs-11840530/v1", read: "2026-12-30" },
    { title: "Application 729, Ladakh Raktsey Karpo Apricot, with the description in GI Journal 160", publisher: "Geographical Indications Registry, India", url: "https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/729", read: "2026-12-30" },
  ],
  related: ["what-gi-tag-means-for-walnuts", "how-to-detect-adulterated-dry-fruits", "which-dates-for-ramadan"],
  status: "draft",
};
