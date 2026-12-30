import { SHOP } from "../../shop-facts";
import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "how-to-detect-adulterated-dry-fruits",
  title: "How to check dry fruits for adulteration at home",
  description:
    "What you can see, smell and taste in nuts, raisins and dates, what no home test can show, which tricks to skip, and where to complain in India.",
  published: "2026-05-12",
  updated: "2026-12-30",
  topic: "Buying guides",
  picture: { src: "/products/almonds.jpg", alt: "Drawing of a green bowl filled with almonds, a few more lying beside it" },
  answer:
    "Your eyes, nose and tongue can find insects, mould, dirt and rancid oil. They cannot measure sulphur dioxide or mould poison, or prove where a nut was grown: that takes a lab or papers. FSSAI's book of home tests has no test made for almonds, walnuts, cashews, raisins, dates or apricots.",
  body: [
    {
      type: "p",
      text: "An earlier version of this article listed four home \"purity tests\" and said every batch we sell is lab tested. We could not back up either, so both are gone. Below is what we could check.",
    },
    { type: "h2", text: "A five-minute check at home" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Read the pack** before you open it. Look for the date of packing, the expiry date, the batch number and the FSSAI licence number. A closed pack must carry all four.",
        "**Pour a handful onto a white plate** in daylight. Look for insects, fine webs, powder, small holes, fur or spots of mould, stones and bits of shell.",
        "**Break three or four nuts open.** Insects and mould can sit inside a clean-looking nut.",
        "**Smell them.** Musty, sour or sharp is a bad sign. Nuts should smell mild.",
        "**Taste one,** but only if it looks and smells clean. Spit it out if the taste is harsh or stale.",
      ],
    },
    { type: "h2", text: "What each fault looks like" },
    {
      type: "p",
      text: "FSSAI's standard for dry fruits and nuts says they must be free of mould, insects living or dead, insect pieces, traces of rodents, mustiness, rancid taste, signs of fermentation and added colour. We found no official survey that shows how often shops in India break these rules, so be careful with anyone who gives you a percentage.",
    },
    {
      type: "table",
      caption: "Faults in dry fruits, and how far a home check gets you",
      head: ["Fault", "What you notice", "Can you be sure at home?"],
      rows: [
        ["Insects", "Webs, powder, holes, live or dead insects", "Yes, if you see them. Eggs are easy to miss"],
        ["Mould", "Fur or dark, green or white spots, musty smell", "Yes, if you see it. Some of it hides inside"],
        ["Old, rancid nuts", "Stale, sharp smell and a harsh taste", "Mostly. A lab measures the acid in the oil"],
        ["Fermented dates or raisins", "Sour or wine-like smell, bubbles, stickiness", "Mostly"],
        ["Added colour", "Very even, strong colour, stained fingers", "No. It is a reason to ask"],
        ["Too much sulphur dioxide", "Sometimes a sharp, burnt-match smell", "No. Only a lab can measure it"],
        ["Wrong origin", "Nothing you can rely on", "No. Ask for the district and read the label"],
      ],
    },
    { type: "h2", text: "Sulphur dioxide: allowed, but limited" },
    {
      type: "p",
      text: "Sulphur dioxide (E220 or INS 220) keeps dried fruit pale or orange. It is a permitted preservative, so finding it on a label is not proof of cheating. The question is how much, and whether the pack tells you.",
    },
    {
      type: "table",
      caption: "FSSAI's highest permitted sulphite level, measured as leftover sulphur dioxide (2023 edition of the additives table)",
      head: ["Food", "Limit per kilogram"],
      rows: [
        ["Dried apricots", "2,000 mg"],
        ["Bleached raisins", "1,500 mg"],
        ["Other dried fruits, nuts and seeds", "1,000 mg"],
      ],
    },
    {
      type: "p",
      text: "Additives must be named in the ingredient list, and sulphite of 10 mg per kilogram or more must be declared as \"Contains sulphite\". So read the label first. Bright yellow raisins or bright orange apricots with nothing on the label deserve a question to the seller. The colour alone does not tell you if the limit was passed.",
    },
    { type: "h2", text: "What FSSAI's home tests cover" },
    {
      type: "p",
      text: "FSSAI's [DART book](https://eatrightindia.gov.in/dart/) (Detect Adulteration with Rapid Test) covers milk, oils, sugar and honey, grains, spices, fresh vegetables, and drinks such as tea and coffee. Three of its tests come close to the dry-fruit shelf:",
    },
    {
      type: "list",
      items: [
        "**Saffron.** Put a little in a glass of water. Artificial colour dissolves quickly. Real saffron goes on giving colour slowly, and it does not break as easily as the fake.",
        "**Honey.** Let a drop fall into a glass of water. If it spreads out, FSSAI says this points to added sugar. The test looks only for that.",
        "**Grains.** Stir two teaspoons into a glass of water. If colour comes off at once, colour was added. This test is written for grains. Almond skins, raisins and dates tint water brown by themselves, so a brown tint proves nothing.",
      ],
    },
    { type: "h2", text: "Tests you can skip" },
    {
      type: "p",
      text: "You may have seen other tricks. None of these is in FSSAI's book, and we found no other official source for them.",
    },
    {
      type: "list",
      items: [
        "**Pressing an almond on paper to see oil.** Every almond holds oil, an old one too.",
        "**Judging by the shape.** Small, curved almonds can be Mamra or another small kind. See [Kashmiri or California almonds](/blog/kashmiri-vs-california-almonds).",
        "**Trusting a \"GI tag\" on walnuts.** [Kashmiri walnuts have no registered GI](/blog/what-gi-tag-means-for-walnuts), and a GI is not a purity test anyway.",
      ],
    },
    { type: "h2", text: "What only a lab can show" },
    {
      type: "p",
      text: "Some moulds make aflatoxin. FSSAI's limit for ready-to-eat nuts is 15 micrograms per kilogram, far too little to see. So do not cut the mould off and eat the rest. Put the whole pack aside and return it.",
    },
    {
      type: "p",
      text: "You may have food tested yourself, under section 40 of the Food Safety and Standards Act. In Delhi, the food safety department names a fee of ₹1,000 per sample for a full report, and does some quick tests for consumers free of charge. Other states may charge differently, so ask yours first.",
    },
    { type: "h2", text: "What to do with a bad pack" },
    {
      type: "list",
      ordered: true,
      items: [
        "Stop eating it. Keep the pack, the rest of the food and the bill.",
        "Take photos of the fault, the batch number and the dates.",
        "Tell the shop. An honest one will want to know, because the rest of the batch may have the same fault.",
        "Report it to FSSAI on [Food Safety Connect](https://foscos.fssai.gov.in/consumergrievance/) or in the app with the same name. FSSAI passes the complaint to the authority for your area.",
        "For a refund that a shop refuses, call the National Consumer Helpline on 1915, from 8 am to 8 pm, or use [its website](https://consumerhelpline.gov.in/).",
      ],
    },
    { type: "h2", text: "How to avoid most of it" },
    {
      type: "list",
      items: [
        "Buy closed packs with a recent packing date, in a size you finish within a few weeks.",
        "Keep shelled nuts cold and airtight. University of California advice gives walnut kernels about a year in the fridge, and less at room temperature.",
        "Ask which harvest the nuts are from. A good seller can answer.",
        "Be careful with a price far below all others. Old stock can be the reason.",
      ],
    },
    { type: "products", slugs: ["kashmiri-walnuts", "kashmiri-mamra-almonds"] },
    {
      type: "note",
      title: "Hold us to the same rules",
      text: `If a pack from us has insects, mould or a rancid taste, write to ${SHOP.email} with a photo and the batch number.`,
    },
  ],
  questions: [
    {
      question: "Are walnuts with a bitter skin spoiled?",
      answer: "Not always. The thin brown skin of a walnut is a little bitter by nature. A spoiled kernel tastes stale or harsh all the way through, and you can usually smell it before you taste it.",
    },
    {
      question: "Is white dust on dates or raisins mould?",
      answer: "It can be sugar. FSSAI's own standard describes sugar crystals on raisins. Crystals are gritty and dissolve in warm water. Mould looks like fur and smells musty. If you are not sure, do not eat it.",
    },
  ],
  sources: [
    { title: "Standards for fruit and vegetable products, 2.3.47: nuts, raisins, dates, dry fruits, walnut kernels (7 May 2025)", publisher: "FSSAI", url: "https://fssai.gov.in/upload/uploadfiles/files/Chapter%202_3_Fruit_Vegetable_products.pdf", read: "2026-12-30" },
    { title: "Appendix A: food additives, category 4.1.2.2 and note 135 (2023 edition)", publisher: "FSSAI", url: "https://fssai.gov.in/upload/uploadfiles/files/Appendix%20A.pdf", read: "2026-12-30" },
    { title: "Labelling and Display Regulations, 2020, version of 4 December 2026", publisher: "FSSAI", url: "https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling_Display_Version_IX_04_12_2026.pdf", read: "2026-12-30" },
    { title: "Contaminants, Toxins and Residues Regulations, version of 19 August 2020", publisher: "FSSAI", url: "https://www.fssai.gov.in/upload/uploadfiles/files/Compendium_Contaminants_Regulations_20_08_2020.pdf", read: "2026-12-30" },
    { title: "DART: Detect Adulteration with Rapid Test", publisher: "FSSAI, Eat Right India", url: "https://eatrightindia.gov.in/dart/", read: "2026-12-30" },
    { title: "Food Safety Connect app, press release of 1 August 2025", publisher: "FSSAI", url: "https://fssai.gov.in/upload/uploadfiles/files/Press%20Release_Food%20Safety%20Connect%20App%20QR%20Code.pdf", read: "2026-12-30" },
    { title: "National Consumer Helpline", publisher: "Department of Consumer Affairs, Government of India", url: "https://consumerhelpline.gov.in/", read: "2026-12-30" },
    { title: "Frequently asked questions: testing by consumers and fees", publisher: "Department of Food Safety, Delhi", url: "https://foodsafety.delhi.gov.in/foodsafety/frequently-asked-questions", read: "2026-12-30" },
    { title: "Harvesting and Storing Your Home Orchard's Nut Crop", publisher: "University of California Agriculture and Natural Resources", url: "https://ccfruitandnuts.ucanr.edu/sites/default/files/2020-09/335707.pdf", read: "2026-12-30" },
  ],
  related: ["what-gi-tag-means-for-walnuts", "kashmiri-vs-california-almonds", "why-ladakhi-apricots-are-brown"],
  status: "published",
};
