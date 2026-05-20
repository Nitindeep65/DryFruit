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
  certifications: string[];
  rating: number;
  reviewCount: number;
  tags: string[];
  isNew?: boolean;
  isBestseller?: boolean;
  pairsWith?: string[];
}

export const products: Product[] = [
  {
    id: "almonds-premium",
    name: "Premium California Almonds",
    slug: "premium-california-almonds",
    description: "Hand-selected California almonds, roasted to perfection. Rich in protein, healthy fats, and vitamin E. Perfect for everyday snacking, gym fuel, or adding to your favorite recipes.",
    shortDescription: "Premium California almonds, rich in protein and healthy fats",
    category: "nuts",
    goals: ["fitness", "heart-health", "energy"],
    images: ["/products/almonds-1.jpg", "/products/almonds-2.jpg"],
    variants: [
      { id: "almonds-250g", weight: 250, weightUnit: "g", grade: "premium", price: 249, sku: "ALM-PRE-250", inStock: true },
      { id: "almonds-500g", weight: 500, weightUnit: "g", grade: "premium", price: 449, compareAtPrice: 499, sku: "ALM-PRE-500", inStock: true },
      { id: "almonds-1kg", weight: 1000, weightUnit: "g", grade: "premium", price: 849, compareAtPrice: 999, sku: "ALM-PRE-1K", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 180,
      protein: 6,
      fats: 15,
      carbs: 6,
      fiber: 4,
    },
    ingredients: ["California Almonds"],
    allergens: ["Tree Nuts"],
    origin: "California, USA",
    certifications: ["FSSAI", "ISO 22000"],
    rating: 4.8,
    reviewCount: 1247,
    tags: ["high-protein", "keto-friendly", "vegan"],
    isBestseller: true,
    pairsWith: ["walnuts-premium", "cashews-premium"],
  },
  {
    id: "walnuts-premium",
    name: "Kashmiri Walnuts",
    slug: "kashmiri-walnuts",
    description: "Premium Kashmiri walnuts with their distinctive light color and rich, buttery flavor. Excellent source of Omega-3 fatty acids for brain health and heart wellness.",
    shortDescription: "Premium Kashmiri walnuts, rich in Omega-3",
    category: "nuts",
    goals: ["heart-health", "brain-health", "fitness"],
    images: ["/products/walnuts-1.jpg", "/products/walnuts-2.jpg"],
    variants: [
      { id: "walnuts-250g", weight: 250, weightUnit: "g", grade: "premium", price: 329, sku: "WAL-PRE-250", inStock: true },
      { id: "walnuts-500g", weight: 500, weightUnit: "g", grade: "premium", price: 599, compareAtPrice: 699, sku: "WAL-PRE-500", inStock: true },
      { id: "walnuts-1kg", weight: 1000, weightUnit: "g", grade: "premium", price: 1099, compareAtPrice: 1299, sku: "WAL-PRE-1K", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 200,
      protein: 5,
      fats: 19,
      carbs: 4,
      fiber: 2,
    },
    ingredients: ["Kashmiri Walnuts"],
    allergens: ["Tree Nuts"],
    origin: "Kashmir, India",
    certifications: ["FSSAI", "Organic India"],
    rating: 4.9,
    reviewCount: 892,
    tags: ["omega-3", "brain-food", "heart-healthy"],
    isBestseller: true,
    pairsWith: ["almonds-premium", "dates-premium"],
  },
  {
    id: "cashews-premium",
    name: "Whole Cashews (W320)",
    slug: "whole-cashews-w320",
    description: "Premium W320 whole cashews from Goa. Creamy, buttery texture perfect for snacking, cooking, or making nut butter. Lightly roasted to enhance flavor.",
    shortDescription: "Premium whole cashews, creamy and buttery",
    category: "nuts",
    goals: ["energy", "fitness"],
    images: ["/products/cashews-1.jpg", "/products/cashews-2.jpg"],
    variants: [
      { id: "cashews-250g", weight: 250, weightUnit: "g", grade: "premium", price: 299, sku: "CAS-PRE-250", inStock: true },
      { id: "cashews-500g", weight: 500, weightUnit: "g", grade: "premium", price: 549, compareAtPrice: 599, sku: "CAS-PRE-500", inStock: true },
      { id: "cashews-1kg", weight: 1000, weightUnit: "g", grade: "premium", price: 999, compareAtPrice: 1199, sku: "CAS-PRE-1K", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 170,
      protein: 5,
      fats: 13,
      carbs: 9,
      fiber: 1,
    },
    ingredients: ["Whole Cashews"],
    allergens: ["Tree Nuts"],
    origin: "Goa, India",
    certifications: ["FSSAI"],
    rating: 4.7,
    reviewCount: 756,
    tags: ["creamy", "versatile", "vegetarian"],
    isBestseller: true,
    pairsWith: ["almonds-premium", "raisins-premium"],
  },
  {
    id: "dates-premium",
    name: "Medjool Dates",
    slug: "medjool-dates",
    description: "Naturally sweet Medjool dates, nature's candy. Rich in fiber, potassium, and natural sugars for instant energy. Perfect pre-workout snack or natural sweetener.",
    shortDescription: "Naturally sweet Medjool dates, nature's candy",
    category: "dried-fruits",
    goals: ["energy", "kids", "fitness"],
    images: ["/products/dates-1.jpg", "/products/dates-2.jpg"],
    variants: [
      { id: "dates-250g", weight: 250, weightUnit: "g", grade: "premium", price: 199, sku: "DAT-PRE-250", inStock: true },
      { id: "dates-500g", weight: 500, weightUnit: "g", grade: "premium", price: 349, compareAtPrice: 399, sku: "DAT-PRE-500", inStock: true },
      { id: "dates-1kg", weight: 1000, weightUnit: "g", grade: "premium", price: 649, compareAtPrice: 799, sku: "DAT-PRE-1K", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 90,
      protein: 1,
      fats: 0,
      carbs: 24,
      fiber: 3,
    },
    ingredients: ["Medjool Dates"],
    allergens: [],
    origin: "Rajasthan, India / Saudi Arabia",
    certifications: ["FSSAI"],
    rating: 4.8,
    reviewCount: 623,
    tags: ["natural-sweetener", "fiber-rich", "pre-workout"],
    isBestseller: true,
    pairsWith: ["walnuts-premium", "almonds-premium"],
  },
  {
    id: "raisins-premium",
    name: "Afghani Black Raisins",
    slug: "afghani-black-raisins",
    description: "Seedless Afghani black raisins with intense sweetness. Sun-dried to perfection, packed with antioxidants and iron. Great for snacking or baking.",
    shortDescription: "Sweet Afghani black raisins, rich in iron",
    category: "dried-fruits",
    goals: ["energy", "kids"],
    images: ["/products/raisins-1.jpg", "/products/raisins-2.jpg"],
    variants: [
      { id: "raisins-250g", weight: 250, weightUnit: "g", grade: "premium", price: 149, sku: "RAI-PRE-250", inStock: true },
      { id: "raisins-500g", weight: 500, weightUnit: "g", grade: "premium", price: 269, compareAtPrice: 299, sku: "RAI-PRE-500", inStock: true },
      { id: "raisins-1kg", weight: 1000, weightUnit: "g", grade: "premium", price: 499, compareAtPrice: 599, sku: "RAI-PRE-1K", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 90,
      protein: 1,
      fats: 0,
      carbs: 22,
      fiber: 1,
    },
    ingredients: ["Black Raisins"],
    allergens: [],
    origin: "Afghanistan",
    certifications: ["FSSAI"],
    rating: 4.6,
    reviewCount: 445,
    tags: ["iron-rich", "antioxidants", "baking"],
    pairsWith: ["cashews-premium", "almonds-premium"],
  },
  {
    id: "trail-mix-fitness",
    name: "Fitness Trail Mix",
    slug: "fitness-trail-mix",
    description: "The perfect gym companion. A balanced blend of almonds, walnuts, pumpkin seeds, and dried cranberries. High protein, healthy fats, and sustained energy.",
    shortDescription: "High-protein trail mix for fitness enthusiasts",
    category: "mixes",
    goals: ["fitness", "energy"],
    images: ["/products/trail-mix-1.jpg", "/products/trail-mix-2.jpg"],
    variants: [
      { id: "trail-mix-200g", weight: 200, weightUnit: "g", grade: "premium", price: 249, sku: "MIX-FIT-200", inStock: true },
      { id: "trail-mix-400g", weight: 400, weightUnit: "g", grade: "premium", price: 449, compareAtPrice: 499, sku: "MIX-FIT-400", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 160,
      protein: 5,
      fats: 11,
      carbs: 12,
      fiber: 3,
    },
    ingredients: ["Almonds", "Walnuts", "Pumpkin Seeds", "Dried Cranberries"],
    allergens: ["Tree Nuts"],
    origin: "India",
    certifications: ["FSSAI"],
    rating: 4.9,
    reviewCount: 567,
    tags: ["high-protein", "gym-ready", "no-added-sugar"],
    isNew: true,
    pairsWith: ["dates-premium"],
  },
  {
    id: "seed-mix-superfood",
    name: "Superfood Seed Mix",
    slug: "superfood-seed-mix",
    description: "Power-packed blend of pumpkin, sunflower, flax, and chia seeds. Rich in Omega-3, fiber, and minerals. Sprinkle on salads, smoothies, or enjoy as is.",
    shortDescription: "Nutrient-dense seed mix with Omega-3",
    category: "seeds",
    goals: ["heart-health", "weight-management", "fitness"],
    images: ["/products/seed-mix-1.jpg", "/products/seed-mix-2.jpg"],
    variants: [
      { id: "seed-mix-200g", weight: 200, weightUnit: "g", grade: "premium", price: 199, sku: "SEE-MIX-200", inStock: true },
      { id: "seed-mix-400g", weight: 400, weightUnit: "g", grade: "premium", price: 349, compareAtPrice: 399, sku: "SEE-MIX-400", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 170,
      protein: 6,
      fats: 14,
      carbs: 5,
      fiber: 4,
    },
    ingredients: ["Pumpkin Seeds", "Sunflower Seeds", "Flax Seeds", "Chia Seeds"],
    allergens: [],
    origin: "India",
    certifications: ["FSSAI", "Organic India"],
    rating: 4.7,
    reviewCount: 334,
    tags: ["omega-3", "fiber-rich", "superfood"],
    pairsWith: ["almond-butter"],
  },
  {
    id: "almond-butter",
    name: "Natural Almond Butter",
    slug: "natural-almond-butter",
    description: "100% pure almond butter, nothing else. Stone-ground for creamy perfection. No added sugar, salt, or oils. Perfect for toast, smoothies, or protein shakes.",
    shortDescription: "100% pure creamy almond butter",
    category: "nut-butters",
    goals: ["fitness", "heart-health"],
    images: ["/products/almond-butter-1.jpg", "/products/almond-butter-2.jpg"],
    variants: [
      { id: "almond-butter-200g", weight: 200, weightUnit: "g", grade: "premium", price: 349, sku: "NUT-ALM-200", inStock: true },
      { id: "almond-butter-400g", weight: 400, weightUnit: "g", grade: "premium", price: 649, compareAtPrice: 699, sku: "NUT-ALM-400", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "32g",
      calories: 190,
      protein: 7,
      fats: 17,
      carbs: 6,
      fiber: 4,
    },
    ingredients: ["Roasted Almonds"],
    allergens: ["Tree Nuts"],
    origin: "India",
    certifications: ["FSSAI"],
    rating: 4.8,
    reviewCount: 423,
    tags: ["no-added-sugar", "high-protein", "keto-friendly"],
    pairsWith: ["dates-premium"],
  },
  {
    id: "gift-box-festive",
    name: "Festive Celebration Box",
    slug: "festive-celebration-box",
    description: "A luxurious gift box perfect for festivals and celebrations. Contains premium almonds, cashews, walnuts, and dates in elegant individual boxes. Includes a personalized greeting card.",
    shortDescription: "Luxurious festive gift box with premium dry fruits",
    category: "gift-boxes",
    goals: [],
    images: ["/products/gift-box-1.jpg", "/products/gift-box-2.jpg"],
    variants: [
      { id: "gift-box-small", weight: 800, weightUnit: "g", grade: "premium", price: 1299, compareAtPrice: 1499, sku: "GFT-FES-SM", inStock: true },
      { id: "gift-box-large", weight: 1600, weightUnit: "g", grade: "premium", price: 2499, compareAtPrice: 2999, sku: "GFT-FES-LG", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 175,
      protein: 5,
      fats: 14,
      carbs: 10,
      fiber: 3,
    },
    ingredients: ["Almonds", "Cashews", "Walnuts", "Dates"],
    allergens: ["Tree Nuts"],
    origin: "India",
    certifications: ["FSSAI"],
    rating: 4.9,
    reviewCount: 234,
    tags: ["gift-ready", "festive", "premium-packaging"],
  },
  {
    id: "gift-box-corporate",
    name: "Corporate Wellness Box",
    slug: "corporate-wellness-box",
    description: "Professional gift box designed for corporate gifting. Features a selection of healthy snacks perfect for office wellness programs. Custom branding available for bulk orders.",
    shortDescription: "Professional wellness gift box for corporates",
    category: "gift-boxes",
    goals: [],
    images: ["/products/corporate-box-1.jpg", "/products/corporate-box-2.jpg"],
    variants: [
      { id: "corporate-box-10", weight: 500, weightUnit: "g", grade: "premium", price: 799, sku: "GFT-COR-10", inStock: true },
      { id: "corporate-box-25", weight: 500, weightUnit: "g", grade: "premium", price: 749, sku: "GFT-COR-25", inStock: true },
      { id: "corporate-box-50", weight: 500, weightUnit: "g", grade: "premium", price: 699, sku: "GFT-COR-50", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 160,
      protein: 5,
      fats: 12,
      carbs: 10,
      fiber: 3,
    },
    ingredients: ["Trail Mix", "Roasted Seeds", "Dried Fruits"],
    allergens: ["Tree Nuts"],
    origin: "India",
    certifications: ["FSSAI"],
    rating: 4.8,
    reviewCount: 156,
    tags: ["corporate", "bulk-orders", "custom-branding"],
  },
  {
    id: "pistachios-premium",
    name: "Iranian Pistachios",
    slug: "iranian-pistachios",
    description: "Premium Iranian pistachios, lightly salted and roasted. These vibrant green nuts are packed with protein, fiber, and antioxidants. Perfect for mindful snacking.",
    shortDescription: "Premium Iranian pistachios, protein-packed",
    category: "nuts",
    goals: ["fitness", "heart-health"],
    images: ["/products/pistachios-1.jpg", "/products/pistachios-2.jpg"],
    variants: [
      { id: "pistachios-250g", weight: 250, weightUnit: "g", grade: "premium", price: 449, sku: "PIS-PRE-250", inStock: true },
      { id: "pistachios-500g", weight: 500, weightUnit: "g", grade: "premium", price: 849, compareAtPrice: 999, sku: "PIS-PRE-500", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 170,
      protein: 6,
      fats: 13,
      carbs: 8,
      fiber: 3,
    },
    ingredients: ["Pistachios", "Sea Salt"],
    allergens: ["Tree Nuts"],
    origin: "Iran",
    certifications: ["FSSAI"],
    rating: 4.8,
    reviewCount: 678,
    tags: ["high-protein", "antioxidants", "mindful-snacking"],
    pairsWith: ["dates-premium"],
  },
  {
    id: "figs-premium",
    name: "Turkish Figs (Anjeer)",
    slug: "turkish-figs-anjeer",
    description: "Succulent Turkish figs, naturally sun-dried. Rich in calcium, fiber, and natural sweetness. Excellent for bone health and digestion. A nutritious alternative to sweets.",
    shortDescription: "Sweet Turkish figs, rich in calcium",
    category: "dried-fruits",
    goals: ["heart-health", "kids"],
    images: ["/products/figs-1.jpg", "/products/figs-2.jpg"],
    variants: [
      { id: "figs-250g", weight: 250, weightUnit: "g", grade: "premium", price: 279, sku: "FIG-PRE-250", inStock: true },
      { id: "figs-500g", weight: 500, weightUnit: "g", grade: "premium", price: 499, compareAtPrice: 599, sku: "FIG-PRE-500", inStock: true },
    ],
    nutritionFacts: {
      servingSize: "30g",
      calories: 75,
      protein: 1,
      fats: 0,
      carbs: 19,
      fiber: 3,
    },
    ingredients: ["Turkish Figs"],
    allergens: [],
    origin: "Turkey",
    certifications: ["FSSAI"],
    rating: 4.7,
    reviewCount: 445,
    tags: ["calcium-rich", "digestive-health", "natural-sweet"],
    pairsWith: ["walnuts-premium"],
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

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: Category): Product[] {
  return products.filter((p) => p.category === category);
}

export function getProductsByGoal(goal: Goal): Product[] {
  return products.filter((p) => p.goals.includes(goal));
}

export function getBestsellers(): Product[] {
  return products.filter((p) => p.isBestseller);
}

export function getNewArrivals(): Product[] {
  return products.filter((p) => p.isNew);
}

export function getRelatedProducts(productId: string): Product[] {
  const product = products.find((p) => p.id === productId);
  if (!product || !product.pairsWith) return [];
  return products.filter((p) => product.pairsWith?.includes(p.id));
}
