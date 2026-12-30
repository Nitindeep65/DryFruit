export type Category = "nuts" | "dried-fruits" | "seeds" | "mixes" | "nut-butters" | "gift-boxes";
export type Goal = "fitness" | "heart-health" | "kids" | "weight-management" | "budget" | "energy" | "brain-health";
export type Grade = "regular" | "premium" | "export";

export interface NutritionFacts {
  servingSize: string;
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  fiber: number;
}

export interface ProductVariant {
  id: string;
  weight: number;
  weightUnit: string;
  grade: Grade;
  price: number;
  compareAtPrice?: number;
  sku: string;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  category: Category;
  goals: Goal[];
  images: string[];
  variants: ProductVariant[];
  nutritionFacts: NutritionFacts;
  ingredients: string[];
  allergens: string[];
  origin: string;
  /** Only what the shop holds a paper for. See .claude/rules/claims.md. */
  certifications: string[];
  rating: number;
  reviewCount: number;
  tags: string[];
  isNew?: boolean;
  isBestseller?: boolean;
  /** Slugs of products that go well with this one. */
  pairsWith?: string[];
}

export const products: Product[] = [
  {
    id: "kashmiri-almonds",
    name: "Kashmiri Mamra Almonds",
    slug: "kashmiri-mamra-almonds",
    description: "Mamra almonds are smaller than the common California almond, curved and uneven in shape, with a rich, nutty taste. These are grown in Budgam and Baramulla in the Kashmir valley. Eat them as they are, or soak them overnight and peel them in the morning, as many families do. Good in kheer, halwa and kahwa.",
    shortDescription: "Small, curved Mamra almonds from the orchards of Budgam and Baramulla.",
    category: "nuts",
    goals: [],
    images: ["/products/almonds.jpg", "/products/almonds-handful.jpg"],
    variants: [
      { id: "kashmiri-almonds-250g", weight: 250, weightUnit: "g", grade: "premium", price: 599, compareAtPrice: 699, sku: "ALM-KSH-250", inStock: true },
      { id: "kashmiri-almonds-500g", weight: 500, weightUnit: "g", grade: "premium", price: 1099, compareAtPrice: 1299, sku: "ALM-KSH-500", inStock: true },
      { id: "kashmiri-almonds-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 1999, compareAtPrice: 2399, sku: "ALM-KSH-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 185, protein: 6, fats: 16, carbs: 5, fiber: 4 },
    ingredients: ["Kashmiri Mamra Almonds"],
    allergens: ["Tree Nuts"],
    origin: "Budgam & Baramulla, Kashmir",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["mamra", "badam", "kashmiri", "soaking", "kahwa"],
    isBestseller: true,
    pairsWith: ["kashmiri-walnuts", "kashmiri-wild-mountain-honey"],
  },
  {
    id: "kashmiri-walnuts",
    name: "Kashmiri Walnuts (Akhrot)",
    slug: "kashmiri-walnuts",
    description: "Walnut trees belong to the villages of Kulgam and Shopian the way apple trees do. The kernels are light in colour with a mild, buttery taste. Eat them plain, with dates, in chutney or baked into bread. Walnuts are rich in oil, so keep them in a closed jar in the fridge once the pack is open.",
    shortDescription: "Light walnut kernels from Kulgam and Shopian, mild and buttery.",
    category: "nuts",
    goals: [],
    images: ["/products/walnuts.jpg", "/products/walnuts-handful.jpg"],
    variants: [
      { id: "kashmiri-walnuts-250g", weight: 250, weightUnit: "g", grade: "premium", price: 449, compareAtPrice: 549, sku: "WAL-KSH-250", inStock: true },
      { id: "kashmiri-walnuts-500g", weight: 500, weightUnit: "g", grade: "premium", price: 799, compareAtPrice: 999, sku: "WAL-KSH-500", inStock: true },
      { id: "kashmiri-walnuts-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 1499, compareAtPrice: 1799, sku: "WAL-KSH-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 196, protein: 5, fats: 20, carbs: 4, fiber: 2 },
    ingredients: ["Kashmiri Walnuts"],
    allergens: ["Tree Nuts"],
    origin: "Kulgam & Shopian, Kashmir",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["akhrot", "kernels", "kashmiri", "baking", "chutney"],
    isBestseller: true,
    pairsWith: ["kashmiri-mamra-almonds", "kashmiri-mazafati-dates"],
  },
  {
    id: "cashew-nuts",
    name: "Premium Cashew Nuts (W240)",
    slug: "premium-cashew-nuts",
    description: "W240 is a size: about 240 whole kernels make one pound (454 g), so the pieces are large. These cashews come from Goa and Kerala, not from Kashmir. They are whole, plain and unsalted. Use them in pulao, korma and sweets, or roast them lightly at home for a snack.",
    shortDescription: "Whole W240 cashews from Goa and Kerala, large and creamy.",
    category: "nuts",
    goals: [],
    images: ["/products/cashews.jpg", "/products/cashews-handful.jpg"],
    variants: [
      { id: "cashews-250g", weight: 250, weightUnit: "g", grade: "premium", price: 349, compareAtPrice: 399, sku: "CAS-W240-250", inStock: true },
      { id: "cashews-500g", weight: 500, weightUnit: "g", grade: "premium", price: 649, compareAtPrice: 749, sku: "CAS-W240-500", inStock: true },
      { id: "cashews-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 1199, compareAtPrice: 1399, sku: "CAS-W240-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 165, protein: 5, fats: 13, carbs: 9, fiber: 1 },
    ingredients: ["Whole Cashew Nuts (W240)"],
    allergens: ["Tree Nuts"],
    origin: "Goa & Kerala, India",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["kaju", "w240", "whole", "unsalted", "cooking"],
    isBestseller: true,
    pairsWith: ["kashmiri-mamra-almonds", "kashmiri-mazafati-dates"],
  },
  {
    id: "kashmiri-apricots",
    name: "Dried Apricots (Khurmani)",
    slug: "kashmiri-dried-apricots",
    description: "Apricots are the summer fruit of Kargil, and drying them is how the harvest lasts through the winter. They are sweet with a little tartness and a firm chew. Soak them in water overnight for a soft breakfast fruit, or cook them slowly for khubani ka meetha.",
    shortDescription: "Dried apricots from Kargil in Ladakh, sweet with a little tartness.",
    category: "dried-fruits",
    goals: [],
    images: ["/products/apricots.jpg", "/products/apricots-handful.jpg"],
    variants: [
      { id: "apricots-250g", weight: 250, weightUnit: "g", grade: "premium", price: 299, compareAtPrice: 349, sku: "APR-KSH-250", inStock: true },
      { id: "apricots-500g", weight: 500, weightUnit: "g", grade: "premium", price: 549, compareAtPrice: 649, sku: "APR-KSH-500", inStock: true },
      { id: "apricots-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 999, compareAtPrice: 1199, sku: "APR-KSH-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 72, protein: 1, fats: 0, carbs: 17, fiber: 2 },
    ingredients: ["Kashmiri Dried Apricots"],
    allergens: [],
    origin: "Kargil, Ladakh",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["khurmani", "khubani", "kargil", "ladakh", "soaking"],
    isNew: false,
    isBestseller: true,
    pairsWith: ["kashmiri-walnuts", "kashmiri-wild-mountain-honey"],
  },
  {
    id: "kashmiri-dates",
    name: "Mazafati Dates",
    slug: "kashmiri-mazafati-dates",
    description: "Mazafati is a soft date with dark, thin skin and a caramel taste. It grows around the city of Bam in Iran. The flesh is moist, so keep the pack in the fridge. Serve the dates at iftar, stuff them with walnuts, or use them in place of sugar in milkshakes and laddoos.",
    shortDescription: "Soft, dark Mazafati dates from Bam in Iran.",
    category: "dried-fruits",
    goals: [],
    images: ["/products/dates.jpg", "/products/dates-handful.jpg"],
    variants: [
      { id: "dates-250g", weight: 250, weightUnit: "g", grade: "premium", price: 249, compareAtPrice: 299, sku: "DAT-MAZ-250", inStock: true },
      { id: "dates-500g", weight: 500, weightUnit: "g", grade: "premium", price: 449, compareAtPrice: 549, sku: "DAT-MAZ-500", inStock: true },
      { id: "dates-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 799, compareAtPrice: 999, sku: "DAT-MAZ-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 83, protein: 1, fats: 0, carbs: 22, fiber: 2 },
    ingredients: ["Mazafati Dates"],
    allergens: [],
    origin: "Bam, Iran",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["khajur", "mazafati", "iran", "ramadan", "iftar"],
    isBestseller: true,
    pairsWith: ["kashmiri-walnuts", "kashmiri-mamra-almonds"],
  },
  {
    id: "kashmiri-shahi-cherries",
    name: "Kashmiri Dried Shahi Cherries",
    slug: "kashmiri-dried-shahi-cherries",
    description: "Kashmir grows most of India's cherries, and the fresh season lasts only a few weeks in early summer. Dried, they keep their deep red colour and a sweet, slightly tart taste. Add them to porridge, cakes and trail mixes, or serve them with nuts after dinner.",
    shortDescription: "Dried cherries from Shopian and Pulwama, deep red, sweet and tart.",
    category: "dried-fruits",
    goals: [],
    images: ["/products/cherries.jpg", "/products/cherries-handful.jpg"],
    variants: [
      { id: "cherries-150g", weight: 150, weightUnit: "g", grade: "premium", price: 499, compareAtPrice: 599, sku: "CHR-KSH-150", inStock: true },
      { id: "cherries-300g", weight: 300, weightUnit: "g", grade: "export", price: 899, compareAtPrice: 1099, sku: "CHR-KSH-300", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 95, protein: 1, fats: 0, carbs: 23, fiber: 2 },
    ingredients: ["Kashmiri Dried Shahi Cherries"],
    allergens: [],
    origin: "Shopian & Pulwama, Kashmir",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["cherry", "shopian", "pulwama", "kashmiri", "baking"],
    isNew: true,
    pairsWith: ["kashmiri-mamra-almonds", "kashmiri-wild-mountain-honey"],
  },
  {
    id: "kashmiri-shilajit",
    name: "Shilajit Resin",
    slug: "kashmiri-pure-shilajit",
    description: "Shilajit is a dark, sticky resin that seeps from rock in the high Himalaya. This one comes from the Zanskar range in Ladakh. It has a strong, earthy, bitter taste and softens in warm water or milk. It is not a dry fruit and not a medicine. Ask your doctor before you use it, above all if you are pregnant or take medicine.",
    shortDescription: "A dark mountain resin from Zanskar in Ladakh, in 15 g and 30 g jars.",
    category: "mixes",
    goals: [],
    images: ["/products/shilajit.jpg"],
    variants: [
      { id: "shilajit-15g", weight: 15, weightUnit: "g", grade: "export", price: 999, compareAtPrice: 1299, sku: "SHI-KSH-15", inStock: true },
      { id: "shilajit-30g", weight: 30, weightUnit: "g", grade: "export", price: 1799, compareAtPrice: 2299, sku: "SHI-KSH-30", inStock: true },
    ],
    nutritionFacts: { servingSize: "300mg", calories: 0, protein: 0, fats: 0, carbs: 0, fiber: 0 },
    ingredients: ["Purified Himalayan Shilajit Resin"],
    allergens: [],
    origin: "Zanskar, Ladakh",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["shilajit", "silajit", "resin", "zanskar", "ladakh"],
    isNew: true,
    isBestseller: true,
    pairsWith: ["kashmiri-wild-mountain-honey", "kashmiri-mamra-almonds"],
  },
  {
    id: "kashmiri-honey",
    name: "Kashmiri Wild Mountain Honey",
    slug: "kashmiri-wild-mountain-honey",
    description: "Honey from the hills around Pahalgam and Gulmarg, with a flowery taste and a warm amber colour. Stir it into kahwa, spread it on toast or pour it over walnuts. Honey may turn thick and grainy in cold weather. Stand the closed jar in warm water and it becomes liquid again. Do not give honey to babies under one year.",
    shortDescription: "Mountain honey from Pahalgam and Gulmarg, for tea, toast and kahwa.",
    category: "mixes",
    goals: [],
    images: ["/products/honey.jpg"],
    variants: [
      { id: "honey-250g", weight: 250, weightUnit: "g", grade: "premium", price: 399, compareAtPrice: 499, sku: "HON-KSH-250", inStock: true },
      { id: "honey-500g", weight: 500, weightUnit: "g", grade: "premium", price: 749, compareAtPrice: 899, sku: "HON-KSH-500", inStock: true },
    ],
    nutritionFacts: { servingSize: "20g", calories: 60, protein: 0, fats: 0, carbs: 16, fiber: 0 },
    ingredients: ["Raw Wild Mountain Honey"],
    allergens: [],
    origin: "Pahalgam & Gulmarg, Kashmir",
    certifications: [],
    rating: 0,
    reviewCount: 0,
    tags: ["shahad", "honey", "kashmiri", "kahwa", "pahalgam"],
    isNew: true,
    pairsWith: ["kashmiri-mamra-almonds", "kashmiri-dried-apricots"],
  },
];

export const categories = [
  { id: "nuts", name: "Nuts", icon: "nut", description: "Almonds, walnuts, cashews & more" },
  { id: "dried-fruits", name: "Dried Fruits", icon: "cherry", description: "Dates, raisins, figs & berries" },
  { id: "seeds", name: "Seeds", icon: "seedling", description: "Pumpkin, sunflower, chia & flax" },
  { id: "mixes", name: "Trail Mixes", icon: "blend", description: "Ready-to-eat healthy blends" },
  { id: "nut-butters", name: "Nut Butters", icon: "jar", description: "Pure, creamy spreads" },
  { id: "gift-boxes", name: "Gift Boxes", icon: "gift", description: "Curated gifts for every occasion" },
];

export const goals = [
  { id: "fitness", name: "Fitness & Muscle", icon: "dumbbell", description: "High-protein options for gym-goers" },
  { id: "heart-health", name: "Heart Health", icon: "heart", description: "Omega-3 rich nuts & seeds" },
  { id: "energy", name: "Energy & Endurance", icon: "zap", description: "Natural energy boosters" },
  { id: "weight-management", name: "Weight Management", icon: "scale", description: "Low-calorie, high-fiber options" },
  { id: "kids", name: "Kids Nutrition", icon: "baby", description: "Healthy snacks for children" },
  { id: "budget", name: "Budget Packs", icon: "wallet", description: "Value packs for families" },
];
