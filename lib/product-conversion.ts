import type { Category, Goal, Grade, NutritionFacts, Product } from "./data";
import { productPictures } from "./product-pictures";

/** A product as stored: prices in paise, lists possibly empty in the database. */
export interface DBProduct {
  id: number;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  category: string;
  origin: string | null;
  images: string[] | null;
  isBestseller: boolean | null;
  isNew: boolean | null;
  nutritionFacts: NutritionFacts | null;
  ingredients: string[] | null;
  allergens: string[] | null;
  certifications: string[] | null;
  goals: string[] | null;
  rating: string | null;
  reviewCount: number | null;
  tags: string[] | null;
  pairsWith: string[] | null;
  variants: DBVariant[];
}

interface DBVariant {
  id: number;
  sku: string;
  weight: number;
  weightUnit: string | null;
  grade: string | null;
  price: number;
  compareAtPrice: number | null;
  inStock: boolean | null;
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
    images: productPictures(dbProduct.slug, dbProduct.images),
    isBestseller: dbProduct.isBestseller ?? false,
    isNew: dbProduct.isNew ?? false,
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
    goals: mappedGoals,
    rating: Number(dbProduct.rating) || 0,
    reviewCount: dbProduct.reviewCount || 0,
    tags: dbProduct.tags || [],
    pairsWith: dbProduct.pairsWith || [],
    variants: (dbProduct.variants || []).map((v) => ({
      id: `variant-${v.id}`,
      weight: v.weight,
      weightUnit: v.weightUnit || "g",
      grade: (v.grade || "premium") as Grade,
      price: v.price / 100, // Convert paise to rupees
      compareAtPrice: v.compareAtPrice ? v.compareAtPrice / 100 : undefined,
      sku: v.sku,
      inStock: v.inStock ?? false,
    })),
  };
}
