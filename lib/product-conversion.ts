import { Product, Goal, Category } from "./data";

export interface DBVariant {
  id: number;
  productId: number;
  sku: string;
  weight: number;
  weightUnit: string;
  grade: string | null;
  price: number; // in paise
  compareAtPrice: number | null;
  inStock: boolean;
  createdAt: string;
}

export interface DBProduct {
  id: number;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  category: string;
  origin: string | null;
  images: string[];
  isBestseller: boolean;
  isNew: boolean;
  inStock: boolean;
  nutritionFacts: {
    servingSize: string;
    calories: number;
    protein: number;
    fats: number;
    carbs: number;
    fiber: number;
  } | null;
  ingredients: string[];
  allergens: string[];
  certifications: string[];
  goals: string[];
  rating: string;
  reviewCount: number;
  tags: string[];
  pairsWith: string[];
  createdAt: string;
  updatedAt: string;
  variants: DBVariant[];
}

export function convertDBProduct(dbProduct: DBProduct): Product {
  const validGoals: Goal[] = [
    "fitness", "heart-health", "kids", "weight-management", 
    "budget", "energy", "brain-health"
  ];
  const mappedGoals = (dbProduct.goals || [])
    .map(g => g as Goal)
    .filter(g => validGoals.includes(g));

  return {
    id: `product-${dbProduct.id}`,
    slug: dbProduct.slug,
    name: dbProduct.name,
    shortDescription: dbProduct.shortDescription || "",
    description: dbProduct.description || "",
    category: dbProduct.category as Category,
    origin: dbProduct.origin || "",
    images: dbProduct.images || [],
    isBestseller: dbProduct.isBestseller,
    isNew: dbProduct.isNew,
    nutritionFacts: dbProduct.nutritionFacts || {
      servingSize: "30g",
      calories: 0,
      protein: 0,
      fats: 0,
      carbs: 0,
      fiber: 0,
    },
    ingredients: dbProduct.ingredients || [],
    allergens: dbProduct.allergens || [],
    certifications: dbProduct.certifications || [],
    goals: mappedGoals.length > 0 ? mappedGoals : ["energy"],
    rating: parseFloat(dbProduct.rating) || 0,
    reviewCount: dbProduct.reviewCount || 0,
    tags: dbProduct.tags || [],
    pairsWith: dbProduct.pairsWith || [],
    variants: (dbProduct.variants || []).map((v) => ({
      id: `variant-${v.id}`,
      weight: v.weight,
      weightUnit: v.weightUnit || "g",
      grade: (v.grade || "premium") as any,
      price: v.price / 100, // Convert paise to rupees
      compareAtPrice: v.compareAtPrice ? v.compareAtPrice / 100 : undefined,
      sku: v.sku,
      inStock: v.inStock,
    })),
  };
}
