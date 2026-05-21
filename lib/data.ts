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
    id: "kashmiri-almonds",
    name: "Kashmiri Mamra Almonds",
    slug: "kashmiri-mamra-almonds",
    description: "Grown at altitudes above 5,000 feet in the orchards of Budgam and Baramulla, Kashmir, Mamra almonds are the most prized variety in India. Unlike California almonds, Mamra are smaller, oil-rich, and have an intense flavour developed by the cool mountain climate and mineral-rich glacial soil. Revered in Ayurveda for brain health, they are traditionally soaked overnight and eaten in the morning. Rich in Vitamin E, magnesium, and healthy monounsaturated fats, they support heart health, skin glow, and sustained energy. Each batch is hand-sorted by Kashmiri farmers and tested for purity before dispatch.",
    shortDescription: "Oil-rich Mamra almonds from Kashmir's mountain orchards — the finest variety in India",
    category: "nuts",
    goals: ["fitness", "heart-health", "brain-health", "energy"],
    images: ["https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=800&q=80"],
    variants: [
      { id: "kashmiri-almonds-250g", weight: 250, weightUnit: "g", grade: "premium", price: 599, compareAtPrice: 699, sku: "ALM-KSH-250", inStock: true },
      { id: "kashmiri-almonds-500g", weight: 500, weightUnit: "g", grade: "premium", price: 1099, compareAtPrice: 1299, sku: "ALM-KSH-500", inStock: true },
      { id: "kashmiri-almonds-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 1999, compareAtPrice: 2399, sku: "ALM-KSH-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 185, protein: 6, fats: 16, carbs: 5, fiber: 4 },
    ingredients: ["Kashmiri Mamra Almonds"],
    allergens: ["Tree Nuts"],
    origin: "Budgam & Baramulla, Kashmir",
    certifications: ["FSSAI", "Organic India", "GI Tagged"],
    rating: 4.9,
    reviewCount: 1842,
    tags: ["mamra", "kashmiri", "high-protein", "ayurvedic", "keto-friendly", "brain-food"],
    isBestseller: true,
    pairsWith: ["kashmiri-walnuts", "kashmiri-honey"],
  },
  {
    id: "kashmiri-walnuts",
    name: "Kashmiri Walnuts (Akhrot)",
    slug: "kashmiri-walnuts",
    description: "Kashmir is one of the world's finest walnut-producing regions, with trees that are over 100 years old growing in the fertile valleys of Kulgam, Anantnag, and Shopian. Kashmiri walnuts are distinguished by their thin shells, light golden kernels, and a mild, buttery flavour — unlike the bitter taste of imported walnuts. They are the richest plant source of Omega-3 fatty acids (ALA), which are clinically linked to reduced cardiovascular risk, improved memory, and reduced inflammation. Studies show regular walnut consumption lowers LDL cholesterol by up to 10%. Sustainably harvested and naturally sun-dried.",
    shortDescription: "Light golden kernels from century-old trees — the world's finest walnuts",
    category: "nuts",
    goals: ["heart-health", "brain-health", "fitness", "weight-management"],
    images: ["https://images.unsplash.com/photo-1563412580953-89c9ba58bc09?w=800&q=80"],
    variants: [
      { id: "kashmiri-walnuts-250g", weight: 250, weightUnit: "g", grade: "premium", price: 449, compareAtPrice: 549, sku: "WAL-KSH-250", inStock: true },
      { id: "kashmiri-walnuts-500g", weight: 500, weightUnit: "g", grade: "premium", price: 799, compareAtPrice: 999, sku: "WAL-KSH-500", inStock: true },
      { id: "kashmiri-walnuts-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 1499, compareAtPrice: 1799, sku: "WAL-KSH-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 196, protein: 5, fats: 20, carbs: 4, fiber: 2 },
    ingredients: ["Kashmiri Walnuts"],
    allergens: ["Tree Nuts"],
    origin: "Kulgam & Shopian, Kashmir",
    certifications: ["FSSAI", "GI Tagged", "Organic India"],
    rating: 4.9,
    reviewCount: 2103,
    tags: ["omega-3", "brain-food", "heart-healthy", "kashmiri", "antioxidants"],
    isBestseller: true,
    pairsWith: ["kashmiri-almonds", "kashmiri-dates"],
  },
  {
    id: "cashew-nuts",
    name: "Premium Cashew Nuts (W240)",
    slug: "premium-cashew-nuts",
    description: "Sourced from the coastal belt of Goa and Kerala, our W240 cashews are among the largest and most prized grade — meaning only 240 kernels per pound, yielding a plump, satisfying bite. Cashews are beloved in Kashmiri cuisine: they are a key ingredient in the royal Wazwan feast, used in kormas, Kashmiri pulao, and sheer chai garnishes. Rich in magnesium (essential for bone strength), zinc (immunity), and heart-healthy oleic acid (the same fat found in olive oil). 100% natural, no preservatives, no added salt. Packed in airtight pouches to preserve freshness.",
    shortDescription: "Large W240 cashews — the grade used in Kashmiri Wazwan cuisine",
    category: "nuts",
    goals: ["energy", "fitness", "heart-health", "kids"],
    images: ["https://images.unsplash.com/photo-1550367083-9fa5411cb303?w=800&q=80"],
    variants: [
      { id: "cashews-250g", weight: 250, weightUnit: "g", grade: "premium", price: 349, compareAtPrice: 399, sku: "CAS-W240-250", inStock: true },
      { id: "cashews-500g", weight: 500, weightUnit: "g", grade: "premium", price: 649, compareAtPrice: 749, sku: "CAS-W240-500", inStock: true },
      { id: "cashews-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 1199, compareAtPrice: 1399, sku: "CAS-W240-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 165, protein: 5, fats: 13, carbs: 9, fiber: 1 },
    ingredients: ["Whole Cashew Nuts (W240)"],
    allergens: ["Tree Nuts"],
    origin: "Goa & Kerala, India",
    certifications: ["FSSAI", "ISO 22000"],
    rating: 4.8,
    reviewCount: 1567,
    tags: ["w240", "large-grade", "wazwan", "creamy", "zinc-rich"],
    isBestseller: true,
    pairsWith: ["kashmiri-almonds", "kashmiri-dates"],
  },
  {
    id: "kashmiri-apricots",
    name: "Kashmiri Dried Apricots (Khurmani)",
    slug: "kashmiri-dried-apricots",
    description: "Called 'Khurmani' in Kashmiri, these wild apricots grow on ancient trees in the high-altitude valleys of Kargil and Ladakh, where the thin mountain air and intense sunlight concentrate their natural sugars and nutrients to extraordinary levels. Unlike commercially farmed apricots, Kashmiri Khurmani are hand-harvested, naturally sun-dried for weeks on flat rooftop rocks, and contain no sulphur dioxide or artificial preservatives. They are an exceptional source of beta-carotene (converted to Vitamin A), iron, and potassium. In Kashmiri households, they are soaked in water overnight and consumed as a morning tonic for skin, eyes, and immunity.",
    shortDescription: "Wild sun-dried apricots from Kargil — harvested without preservatives or sulphur",
    category: "dried-fruits",
    goals: ["energy", "heart-health", "kids", "weight-management"],
    images: ["https://images.unsplash.com/photo-1585059895524-72359e06133a?w=800&q=80"],
    variants: [
      { id: "apricots-250g", weight: 250, weightUnit: "g", grade: "premium", price: 299, compareAtPrice: 349, sku: "APR-KSH-250", inStock: true },
      { id: "apricots-500g", weight: 500, weightUnit: "g", grade: "premium", price: 549, compareAtPrice: 649, sku: "APR-KSH-500", inStock: true },
      { id: "apricots-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 999, compareAtPrice: 1199, sku: "APR-KSH-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 72, protein: 1, fats: 0, carbs: 17, fiber: 2 },
    ingredients: ["Kashmiri Dried Apricots"],
    allergens: [],
    origin: "Kargil & Ladakh, Kashmir",
    certifications: ["FSSAI", "GI Tagged"],
    rating: 4.8,
    reviewCount: 934,
    tags: ["khurmani", "sulphur-free", "vitamin-a", "iron-rich", "kashmiri", "no-preservatives"],
    isNew: false,
    isBestseller: true,
    pairsWith: ["kashmiri-walnuts", "kashmiri-honey"],
  },
  {
    id: "kashmiri-dates",
    name: "Kashmiri Mazafati Dates",
    slug: "kashmiri-mazafati-dates",
    description: "While dates are not native to Kashmir, the prized Mazafati variety — known as the 'king of dates' — is widely traded and beloved in Kashmiri households, where they are a staple of Eid celebrations, Kahwa (traditional green tea), and daily Ramadan iftars. Mazafati dates from Bam, Iran, are distinguished by their dark colour, soft flesh, and caramel-like sweetness. Each 100g contains more potassium than a banana, over 6g of fiber, and a natural glycaemic index far lower than refined sugar — making them the ideal natural sweetener. Rich in B vitamins for nerve health and magnesium for sleep quality.",
    shortDescription: "Soft Mazafati dates — the 'king of dates', staple of Kashmiri Eid & Kahwa",
    category: "dried-fruits",
    goals: ["energy", "kids", "fitness", "brain-health"],
    images: ["https://images.unsplash.com/photo-1548255006-6cb2b6015efb?w=800&q=80"],
    variants: [
      { id: "dates-250g", weight: 250, weightUnit: "g", grade: "premium", price: 249, compareAtPrice: 299, sku: "DAT-MAZ-250", inStock: true },
      { id: "dates-500g", weight: 500, weightUnit: "g", grade: "premium", price: 449, compareAtPrice: 549, sku: "DAT-MAZ-500", inStock: true },
      { id: "dates-1kg", weight: 1000, weightUnit: "g", grade: "export", price: 799, compareAtPrice: 999, sku: "DAT-MAZ-1K", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 83, protein: 1, fats: 0, carbs: 22, fiber: 2 },
    ingredients: ["Mazafati Dates"],
    allergens: [],
    origin: "Bam, Iran (traded via Kashmir)",
    certifications: ["FSSAI"],
    rating: 4.8,
    reviewCount: 1289,
    tags: ["mazafati", "natural-sweetener", "fiber-rich", "ramadan", "kahwa", "kashmiri-staple"],
    isBestseller: true,
    pairsWith: ["kashmiri-walnuts", "kashmiri-almonds"],
  },
  {
    id: "kashmiri-shahi-cherries",
    name: "Kashmiri Dried Shahi Cherries",
    slug: "kashmiri-dried-shahi-cherries",
    description: "Kashmir is one of the few places in India where cherries grow, and the Shahi (royal) variety from the orchards of Shopian and Pulwama is among the sweetest and most flavourful in Asia. Harvested in June–July at peak ripeness, they are gently dehydrated to concentrate their natural anthocyanins — the powerful antioxidants that give cherries their deep ruby colour. Clinical research shows tart cherry extracts significantly reduce muscle soreness after exercise (DOMS), making them a favourite recovery food among athletes. Also rich in melatonin precursors for better sleep, and anti-inflammatory compounds that ease joint pain. A rare, seasonal product from the valley.",
    shortDescription: "Royal Shopian cherries — naturally dried, antioxidant-rich, rare seasonal produce",
    category: "dried-fruits",
    goals: ["fitness", "heart-health", "energy", "weight-management"],
    images: ["https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=800&q=80"],
    variants: [
      { id: "cherries-150g", weight: 150, weightUnit: "g", grade: "premium", price: 499, compareAtPrice: 599, sku: "CHR-KSH-150", inStock: true },
      { id: "cherries-300g", weight: 300, weightUnit: "g", grade: "export", price: 899, compareAtPrice: 1099, sku: "CHR-KSH-300", inStock: true },
    ],
    nutritionFacts: { servingSize: "30g", calories: 95, protein: 1, fats: 0, carbs: 23, fiber: 2 },
    ingredients: ["Kashmiri Dried Shahi Cherries"],
    allergens: [],
    origin: "Shopian & Pulwama, Kashmir",
    certifications: ["FSSAI", "GI Tagged"],
    rating: 4.9,
    reviewCount: 712,
    tags: ["shahi", "antioxidants", "muscle-recovery", "anti-inflammatory", "kashmiri", "seasonal"],
    isNew: true,
    pairsWith: ["kashmiri-almonds", "kashmiri-honey"],
  },
  {
    id: "kashmiri-shilajit",
    name: "Kashmiri Pure Shilajit (Silajit)",
    slug: "kashmiri-pure-shilajit",
    description: "Shilajit — meaning 'conqueror of mountains' in Sanskrit — is a rare, tar-like resin that oozes from rock crevices in the high Himalayas of Kashmir, Ladakh, and Gilgit-Baltistan at altitudes between 8,000 and 16,000 feet. Formed over millennia by the slow decomposition of plant matter compressed under mountain rock, it is one of Ayurveda's most revered Rasayana (rejuvenating) substances. Our Kashmiri Shilajit is harvested by hand from remote cliff faces in the Zanskar range, purified using traditional cold-water filtration — never heated — and lab-tested for heavy metals and purity. It contains over 85 ionic minerals and fulvic acid, the carrier molecule that shuttles nutrients directly into cells. Clinical trials show purified Shilajit significantly raises total testosterone and DHEA levels in men, improves mitochondrial function (cellular energy), enhances iron absorption (beneficial for anaemia), and reduces chronic fatigue. Used in Kashmiri folk medicine for centuries to build stamina, sharpen memory, and support kidney and joint health.",
    shortDescription: "Pure Himalayan Shilajit resin from Zanskar range — 85+ minerals, fulvic acid, lab tested",
    category: "mixes",
    goals: ["fitness", "energy", "brain-health", "heart-health"],
    images: ["https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&q=80"],
    variants: [
      { id: "shilajit-15g", weight: 15, weightUnit: "g", grade: "export", price: 999, compareAtPrice: 1299, sku: "SHI-KSH-15", inStock: true },
      { id: "shilajit-30g", weight: 30, weightUnit: "g", grade: "export", price: 1799, compareAtPrice: 2299, sku: "SHI-KSH-30", inStock: true },
    ],
    nutritionFacts: { servingSize: "300mg", calories: 0, protein: 0, fats: 0, carbs: 0, fiber: 0 },
    ingredients: ["Purified Himalayan Shilajit Resin"],
    allergens: [],
    origin: "Zanskar Range, Ladakh & Kashmir",
    certifications: ["FSSAI", "Ayush Certified", "Heavy Metal Tested"],
    rating: 4.9,
    reviewCount: 1103,
    tags: ["shilajit", "silajit", "fulvic-acid", "testosterone", "ayurvedic", "himalayan", "energy", "rasayana"],
    isNew: true,
    isBestseller: true,
    pairsWith: ["kashmiri-honey", "kashmiri-almonds"],
  },
  {
    id: "kashmiri-honey",
    name: "Kashmiri Wild Mountain Honey",
    slug: "kashmiri-wild-mountain-honey",
    description: "Raw, unfiltered honey harvested by indigenous Kashmiri beekeepers from wild hives in the pine and acacia forests of Pahalgam, Gulmarg, and Sonamarg at elevations above 7,000 feet. Unlike commercially pasteurised honey, our wild mountain honey retains all natural enzymes, bee pollen, propolis, and beeswax fragments — responsible for its anti-bacterial, anti-fungal, and wound-healing properties. The cold mountain air slows fermentation, preserving potency. Rich in natural antioxidants, it has a complex floral flavour profile with notes of pine, wildflowers, and alpine herbs. Traditionally used in Kashmiri homes to soothe sore throats, boost immunity, and sweeten Kahwa.",
    shortDescription: "Raw unfiltered honey from Pahalgam beekeepers — enzymes, pollen & propolis intact",
    category: "mixes",
    goals: ["energy", "heart-health", "kids", "fitness"],
    images: ["https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&q=80"],
    variants: [
      { id: "honey-250g", weight: 250, weightUnit: "g", grade: "premium", price: 399, compareAtPrice: 499, sku: "HON-KSH-250", inStock: true },
      { id: "honey-500g", weight: 500, weightUnit: "g", grade: "premium", price: 749, compareAtPrice: 899, sku: "HON-KSH-500", inStock: true },
    ],
    nutritionFacts: { servingSize: "20g", calories: 60, protein: 0, fats: 0, carbs: 16, fiber: 0 },
    ingredients: ["Raw Wild Mountain Honey"],
    allergens: [],
    origin: "Pahalgam & Gulmarg, Kashmir",
    certifications: ["FSSAI", "Organic India"],
    rating: 4.9,
    reviewCount: 876,
    tags: ["raw", "unfiltered", "wild-honey", "kashmiri", "antibacterial", "kahwa", "immunity"],
    isNew: true,
    pairsWith: ["kashmiri-almonds", "kashmiri-apricots"],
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
