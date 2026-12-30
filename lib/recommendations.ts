import type { Category, Goal, Grade, Product, ProductVariant } from "./data";
import { productPictures } from "./product-pictures";

/** A product as /api/recommendations returns it: a database row, with prices in paise. */
export interface RecommendedProduct {
  id: number;
  slug: string;
  name: string;
  category: Category;
  goals: Goal[] | null;
  images: string[] | null;
  short_description: string | null;
  description: string | null;
  origin: string | null;
  rating: number | string | null;
  /** Why it is recommended. */
  reason?: string;
  variant_id: number | null;
  sku: string | null;
  price: number;
  compare_at_price: number | null;
  weight: number;
  weight_unit: string;
  grade: Grade | null;
}

/** Uses the same ids as the rest of the shop, so the same item is one line in the cart. */
export function toCartItem(row: RecommendedProduct): { product: Product; variant: ProductVariant } {
  const variant: ProductVariant = {
    id: `variant-${row.variant_id}`,
    sku: row.sku ?? "",
    weight: row.weight,
    weightUnit: row.weight_unit || "g",
    grade: row.grade ?? "premium",
    price: row.price / 100,
    compareAtPrice: row.compare_at_price ? row.compare_at_price / 100 : undefined,
    inStock: true,
  };
  const product: Product = {
    id: `product-${row.id}`,
    slug: row.slug,
    name: row.name,
    category: row.category,
    goals: row.goals ?? [],
    images: productPictures(row.slug, row.images),
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    origin: row.origin ?? "",
    rating: Number(row.rating) || 0,
    reviewCount: 0,
    variants: [variant],
    nutritionFacts: { servingSize: "30g", calories: 0, protein: 0, fats: 0, carbs: 0, fiber: 0 },
    ingredients: [],
    allergens: [],
    certifications: [],
    tags: [],
  };
  return { product, variant };
}
