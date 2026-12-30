import type { Category } from "@/lib/data";

/**
 * Texts to begin a new product with. They say only what is true for every pack of that food: how it looks and
 * tastes and how to use it. The place, the price and the photo are the owner's to add, because only they know the pack.
 */
type ReadyText = { name: string; category: Category; shortDescription: string; description: string; sizes: string[] };

export const READY_TEXTS: ReadyText[] = [
  {
    name: "Dried Apricots (Khurmani)", category: "dried-fruits", sizes: ["250", "500"],
    shortDescription: "Dried apricots, sweet with a little tartness and a firm chew.",
    description: "Dried apricots, sweet with a little tartness and a firm chew. Eat them as they are, soak them in water overnight for a soft breakfast fruit, or cook them slowly for khubani ka meetha. Keep the pack closed and away from heat.",
  },
  {
    name: "Mazafati Dates", category: "dried-fruits", sizes: ["500", "1000"],
    shortDescription: "Soft, dark dates with thin skin and a caramel taste.",
    description: "Mazafati is a soft date with dark, thin skin and a caramel taste. The flesh is moist, so keep the pack in the fridge from the day it arrives. Serve the dates at iftar, fill them with walnuts, or use them in place of sugar in milkshakes and laddoos.",
  },
  {
    name: "Dried Cherries", category: "dried-fruits", sizes: ["100", "250"],
    shortDescription: "Dried cherries, deep red, sweet and slightly tart.",
    description: "Dried cherries keep their deep red colour and a sweet, slightly tart taste. Add them to porridge, cakes and trail mixes, or serve them with nuts after dinner. Close the pack well after opening, so that they stay soft.",
  },
  {
    name: "Raisins (Kishmish)", category: "dried-fruits", sizes: ["250", "500"],
    shortDescription: "Raisins, small, soft and sweet, for kheer, pulao and snacking.",
    description: "Kishmish are dried grapes: small, soft and sweet. They belong in kheer, halwa and pulao, and children like them with nuts. Rinse them before use. Soaked in warm water for ten minutes they become plump. Keep them in a closed jar in a cool place.",
  },
  {
    name: "Dried Figs (Anjeer)", category: "dried-fruits", sizes: ["250", "500"],
    shortDescription: "Dried figs, chewy and honey-sweet, with small crunchy seeds.",
    description: "Anjeer are figs that were dried and pressed flat. They are chewy and taste like honey, with small seeds that crunch. Eat them as they are, soak them overnight in water or milk, or cook them into barfi. A white film can be fruit sugar that has come to the surface. In warm months keep the pack in the fridge.",
  },
  {
    name: "Pistachios in the Shell (Pista)", category: "nuts", sizes: ["250", "500"],
    shortDescription: "Pistachios in their open shells, green inside, to crack at the table.",
    description: "Pistachios in their open shells, green inside. They are a snack to share, because everybody opens their own. About half of the weight is shell, so buy twice as much as you would without. Without the shell they go on kulfi, phirni and barfi. Keep them in a closed jar, so that they stay crisp.",
  },
  {
    name: "Fox Nuts (Makhana)", category: "seeds", sizes: ["100", "250"],
    shortDescription: "Light, popped water-lily seeds to roast in ghee or cook in kheer.",
    description: "Makhana are the popped seeds of a water lily: light, white and mild. Roast them slowly in a little ghee until they crack between the fingers, then add salt or spices. They also go into kheer and curries. They weigh little, so 100 g fill a large bowl. Keep them in a closed jar, because they turn soft in damp air.",
  },
  {
    name: "Pumpkin Seeds", category: "seeds", sizes: ["250", "500"],
    shortDescription: "Green pumpkin seed kernels, mild and nutty, to roast or sprinkle.",
    description: "Pumpkin seeds without their shell, green, mild and nutty. Roast them in a dry pan until they begin to pop, then sprinkle them on salad, dal, porridge or bread. They hold a lot of oil, so keep the pack closed and in warm months in the fridge.",
  },
  {
    name: "Honey", category: "mixes", sizes: ["250", "500"],
    shortDescription: "Honey for tea, toast and kahwa.",
    description: "Stir it into kahwa, spread it on toast or pour it over walnuts. Honey may turn thick and grainy in cold weather. Stand the closed jar in warm water and it becomes liquid again. Do not give honey to babies under one year.",
  },
];
