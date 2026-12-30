import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "walnuts-in-shell-or-kernels",
  title: "Walnuts in the shell or kernels: which costs less?",
  description:
    "More than half of a walnut is often shell. One simple sum shows if akhrot in the shell or giri is cheaper, with a table and a test with ten nuts at home.",
  published: "2027-02-05",
  updated: "2027-02-05",
  topic: "Buying guides",
  picture: { src: "/products/walnuts.jpg", alt: "Drawing of a bowl filled with light brown walnut kernels" },
  answer:
    "Divide the price of walnuts in the shell by the share that is kernel, usually about 0.44. Walnuts at ₹500 a kilo in the shell then cost about ₹1,136 a kilo to eat. If kernels (akhrot giri) cost less than that, buy kernels. Thick-shelled nuts give much less, so crack ten before you buy a sack.",
  body: [
    { type: "p", text: "A bag of akhrot in the shell looks cheap beside a pack of giri. But you do not eat the shell. This is how to compare them fairly. We sell [walnuts from Kashmir](/product/kashmiri-walnuts), so do the sum yourself and do not take our word for it." },
    { type: "h2", text: "How much of a walnut is kernel?" },
    {
      type: "table",
      caption: "Kernel as a share of the whole nut's weight",
      head: ["Walnuts", "Kernel", "From 1 kg you get"],
      rows: [
        ["American, average of the crop", "43% to 44%", "430 to 440 g"],
        ["The five richest trees in a Jammu search", "Over 50%", "More than 500 g"],
        ["All trees in that search, lowest", "18.5%", "185 g"],
        ["All trees in that search, highest", "61.4%", "614 g"],
      ],
    },
    { type: "p", text: "The Jammu numbers are from a search for good mother trees, in which researchers looked at 790 trees that had grown from seed. No two were alike. That is why one bag of Kashmiri akhrot cracks between your fingers and the next one needs a hammer." },
    { type: "h2", text: "The price in the shell, turned into a kernel price" },
    {
      type: "table",
      caption: "Examples, not offers: what 1 kg of kernels really costs you when you buy in the shell",
      head: ["In the shell, 1 kg", "Thin shell, 50%", "Average, 44%", "Thick shell, 30%"],
      rows: [
        ["₹400", "₹800", "₹909", "₹1,333"],
        ["₹500", "₹1,000", "₹1,136", "₹1,667"],
        ["₹600", "₹1,200", "₹1,364", "₹2,000"],
        ["₹800", "₹1,600", "₹1,818", "₹2,667"],
      ],
    },
    { type: "p", text: "Now look at the price of kernels per kilo. If it is below your column, kernels are cheaper and you save the work. If it is far below everything in the table, ask why: old stock and small dark pieces are sold for less." },
    { type: "h2", text: "Test ten nuts" },
    {
      type: "list",
      ordered: true,
      items: [
        "Weigh ten walnuts in the shell.",
        "Crack them and weigh the kernels, without the thin walls between the halves.",
        "Divide the second number by the first. 0.44 is average.",
        "Count the bad ones, too. An empty or mouldy nut costs the same as a good one.",
      ],
    },
    { type: "h2", text: "When each one makes sense" },
    {
      type: "table",
      caption: "Our view, by use",
      head: ["Use", "Take"],
      rows: [
        ["A bowl on the table, with a nutcracker", "In the shell. Half of the fun is the cracking"],
        ["Baking, chutney, halwa", "Kernels. For 200 g you would crack about 50 nuts"],
        ["Puja, shagun, a wedding basket", "In the shell, whole and clean"],
        ["Tiffin and travel", "Kernels"],
        ["Keeping in a cupboard", "In the shell. Kernels take on damp and smells more easily"],
      ],
    },
    { type: "p", text: "In the fridge the shell makes no difference: with or without it, walnuts keep for about [a year in the cold](/blog/store-dry-fruits-in-summer). And do not judge by the look: many Kashmiri trees grew from seed, so their nuts are less even than [those from Chile and California](/blog/kashmiri-chile-california-walnuts)." },
    { type: "products", slugs: ["kashmiri-walnuts", "kashmiri-mamra-almonds"] },
  ],
  questions: [
    { question: "What does kagzi akhrot mean?", answer: "Kagaz is paper. A kagzi walnut has a shell so thin that you can open it by hand. It costs more per kilo in the shell, but more of that kilo is kernel." },
    { question: "How many walnuts make 100 g of kernels?", answer: "About 25. The US food database counts seven nuts for 28 g." },
  ],
  sources: [
    { title: "Walnut supply tables: factor from in-shell to shelled weight, 0.43 to 0.44 from 2010/11 to 2018/19", publisher: "US Department of Agriculture", url: "https://www.ams.usda.gov/sites/default/files/media/Exhibit8USDAdonhinmanwalnuttables1-6.pdf", read: "2026-12-31" },
    { title: "Exploiting genetic diversity of walnut from Jammu region of India for export related traits: 790 trees, kernel 18.54% to 61.40% (summary)", publisher: "FAO AGRIS", url: "https://agris.fao.org/search/en/records/647480ae2d3f560f80b16de6", read: "2026-12-31" },
    { title: "Nuts, walnuts, english: 7 nuts in the shell give 28 g", publisher: "US Department of Agriculture, FoodData Central", url: "https://fdc.nal.usda.gov/food-details/170187/nutrients", read: "2026-12-31" },
    { title: "Nuts: Safe Methods for Home Gardeners to Harvest, Store, and Enjoy: storage with and without shell", publisher: "University of California", url: "https://ucfoodsafety.ucdavis.edu/files/48870.pdf", read: "2026-12-31" },
  ],
  related: ["kashmiri-chile-california-walnuts", "how-to-detect-adulterated-dry-fruits", "pieces-in-100-g-of-dry-fruits"],
  status: "published",
};
