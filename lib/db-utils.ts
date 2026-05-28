// Database utility functions for products
// These can be used in both API routes and Server Components

import { db, type AppDatabase } from './db';

function requireDb(): AppDatabase {
  if (!db) throw new Error('Database not configured');
  return db;
}
import { products, productVariants, Product } from './schema';
import { eq, desc, asc, sql, and, or, like } from 'drizzle-orm';

// Type for product with variants
type ProductWithVariants = Product & {
  variants: typeof productVariants.$inferSelect[];
};

// ============== PRODUCT QUERIES ==============

// Get all products with variants
export async function getAllProducts(options?: {
  category?: string;
  bestseller?: boolean;
  newArrival?: boolean;
  inStock?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'created_at' | 'price' | 'rating' | 'name';
  order?: 'asc' | 'desc';
}) {
  const {
    category,
    bestseller,
    newArrival,
    inStock,
    limit = 100,
    offset = 0,
    sortBy = 'created_at',
    order = 'desc'
  } = options || {};

  let query = requireDb().query.products.findMany({
    limit,
    offset,
    orderBy: order === 'desc' 
      ? desc(products.createdAt) 
      : asc(products.createdAt),
    with: {
      variants: true
    }
  });

  const allProducts = await query;

  // Filter in memory for complex queries
  let filtered: ProductWithVariants[] = allProducts;

  if (category && category !== 'all') {
    filtered = filtered.filter((p: ProductWithVariants) => p.category === category);
  }

  if (bestseller !== undefined) {
    filtered = filtered.filter((p: ProductWithVariants) => p.isBestseller === bestseller);
  }

  if (newArrival !== undefined) {
    filtered = filtered.filter((p: ProductWithVariants) => p.isNew === newArrival);
  }

  if (inStock !== undefined) {
    filtered = filtered.filter((p: ProductWithVariants) => p.inStock === inStock);
  }

  return filtered;
}

// Get product by slug
export async function getProductBySlug(slug: string) {
  return await requireDb().query.products.findFirst({
    where: eq(products.slug, slug),
    with: {
      variants: true
    }
  });
}

// Get product by ID
export async function getProductById(id: number) {
  return await requireDb().query.products.findFirst({
    where: eq(products.id, id),
    with: {
      variants: true
    }
  });
}

// Search products
export async function searchProducts(query: string) {
  const allProducts = await requireDb().query.products.findMany({
    with: { variants: true }
  });
  
  const searchTerm = query.toLowerCase();
  return allProducts.filter((p: ProductWithVariants) => 
    p.name.toLowerCase().includes(searchTerm) ||
    p.description?.toLowerCase().includes(searchTerm) ||
    p.tags?.some((tag: string) => tag.toLowerCase().includes(searchTerm))
  );
}

// Get bestsellers
export async function getBestsellers(limit = 8) {
  const allProducts = await requireDb().query.products.findMany({
    with: { variants: true }
  });
  
  return allProducts
    .filter((p: ProductWithVariants) => p.isBestseller)
    .sort((a: ProductWithVariants, b: ProductWithVariants) => (b.rating ? parseFloat(b.rating as string) : 0) - (a.rating ? parseFloat(a.rating as string) : 0))
    .slice(0, limit);
}

// Get new arrivals
export async function getNewArrivals(limit = 8) {
  const allProducts = await requireDb().query.products.findMany({
    with: { variants: true },
    orderBy: desc(products.createdAt),
    limit
  });
  
  return allProducts.filter((p: ProductWithVariants) => p.isNew);
}

// Get related products
export async function getRelatedProducts(slug: string, limit = 4) {
  const product = await getProductBySlug(slug);
  if (!product) return [];

  const allProducts = await requireDb().query.products.findMany({
    with: { variants: true },
    limit: limit + 1
  });

  // First try: products that pair with this product
  let related = allProducts.filter((p: ProductWithVariants) => 
    p.id !== product.id && 
    p.pairsWith?.includes(slug)
  );

  // Second try: same category
  if (related.length < limit) {
    const sameCategory = allProducts.filter((p: ProductWithVariants) => 
      p.id !== product.id && 
      p.category === product.category &&
      !related.find((r: ProductWithVariants) => r.id === p.id)
    );
    related = [...related, ...sameCategory];
  }

  return related.slice(0, limit);
}

// ============== PRODUCT MUTATIONS ==============

// Create product
export async function createProduct(data: {
  slug: string;
  name: string;
  shortDescription?: string;
  description?: string;
  category: string;
  origin?: string;
  images?: string[];
  isBestseller?: boolean;
  isNew?: boolean;
  inStock?: boolean;
  nutritionFacts?: object;
  ingredients?: string[];
  allergens?: string[];
  certifications?: string[];
  goals?: string[];
  tags?: string[];
  pairsWith?: string[];
  variants: Array<{
    sku?: string;
    weight: number;
    weightUnit?: string;
    grade?: string;
    price: number; // in rupees, will convert to paise
    compareAtPrice?: number;
    inStock?: boolean;
  }>;
}) {
  // Check for duplicate slug
  const existing = await requireDb().query.products.findFirst({
    where: eq(products.slug, data.slug)
  });

  if (existing) {
    throw new Error(`Product with slug "${data.slug}" already exists`);
  }

  // Create product
  const [newProduct] = await requireDb().insert(products).values({
    slug: data.slug,
    name: data.name,
    shortDescription: data.shortDescription || null,
    description: data.description || null,
    category: data.category as any,
    origin: data.origin || null,
    images: data.images || [],
    isBestseller: data.isBestseller || false,
    isNew: data.isNew || false,
    inStock: data.inStock !== undefined ? data.inStock : true,
    nutritionFacts: data.nutritionFacts as any,
    ingredients: data.ingredients || [],
    allergens: data.allergens || [],
    certifications: data.certifications || [],
    goals: data.goals || [],
    tags: data.tags || [],
    pairsWith: data.pairsWith || []
  }).returning();

  // Create variants
  if (data.variants && data.variants.length > 0) {
    const variantInserts = data.variants.map(variant => ({
      productId: newProduct.id,
      sku: variant.sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      weight: variant.weight,
      weightUnit: variant.weightUnit || 'g',
      grade: variant.grade || 'premium',
      price: Math.round(variant.price * 100), // Convert to paise
      compareAtPrice: variant.compareAtPrice ? Math.round(variant.compareAtPrice * 100) : null,
      inStock: variant.inStock !== undefined ? variant.inStock : true
    }));

    await requireDb().insert(productVariants).values(variantInserts);
  }

  // Return complete product
  return await getProductById(newProduct.id);
}

// Update product
export async function updateProduct(
  slug: string, 
  data: Partial<typeof products.$inferInsert> & {
    variants?: Array<{
      id?: number;
      sku?: string;
      weight: number;
      weightUnit?: string;
      grade?: string;
      price: number;
      compareAtPrice?: number;
      inStock?: boolean;
    }>;
  }
) {
  const existing = await getProductBySlug(slug);
  if (!existing) {
    throw new Error(`Product with slug "${slug}" not found`);
  }

  // Update product fields
  const updateData: any = {
    updatedAt: new Date()
  };

  if (data.name !== undefined) updateData.name = data.name;
  if (data.shortDescription !== undefined) updateData.shortDescription = data.shortDescription;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.origin !== undefined) updateData.origin = data.origin;
  if (data.images !== undefined) updateData.images = data.images;
  if (data.isBestseller !== undefined) updateData.isBestseller = data.isBestseller;
  if (data.isNew !== undefined) updateData.isNew = data.isNew;
  if (data.inStock !== undefined) updateData.inStock = data.inStock;
  if (data.nutritionFacts !== undefined) updateData.nutritionFacts = data.nutritionFacts;
  if (data.ingredients !== undefined) updateData.ingredients = data.ingredients;
  if (data.allergens !== undefined) updateData.allergens = data.allergens;
  if (data.certifications !== undefined) updateData.certifications = data.certifications;
  if (data.goals !== undefined) updateData.goals = data.goals;
  if (data.rating !== undefined) updateData.rating = data.rating;
  if (data.reviewCount !== undefined) updateData.reviewCount = data.reviewCount;
  if (data.tags !== undefined) updateData.tags = data.tags;
  if (data.pairsWith !== undefined) updateData.pairsWith = data.pairsWith;

  await requireDb().update(products)
    .set(updateData)
    .where(eq(products.id, existing.id));

  // Handle variants if provided
  if (data.variants) {
    // Delete existing variants
    await requireDb().delete(productVariants)
      .where(eq(productVariants.productId, existing.id));

    // Insert new variants
    const variantInserts = data.variants.map(variant => ({
      productId: existing.id,
      sku: variant.sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      weight: variant.weight,
      weightUnit: variant.weightUnit || 'g',
      grade: variant.grade || 'premium',
      price: Math.round(variant.price * 100),
      compareAtPrice: variant.compareAtPrice ? Math.round(variant.compareAtPrice * 100) : null,
      inStock: variant.inStock !== undefined ? variant.inStock : true
    }));

    await requireDb().insert(productVariants).values(variantInserts);
  }

  return await getProductById(existing.id);
}

// Delete product
export async function deleteProduct(slug: string) {
  const existing = await getProductBySlug(slug);
  if (!existing) {
    throw new Error(`Product with slug "${slug}" not found`);
  }

  await requireDb().delete(products)
    .where(eq(products.id, existing.id));

  return { success: true, deletedId: existing.id };
}

// Toggle product stock status
export async function toggleProductStock(slug: string) {
  const existing = await getProductBySlug(slug);
  if (!existing) {
    throw new Error(`Product with slug "${slug}" not found`);
  }

  await requireDb().update(products)
    .set({ inStock: !existing.inStock })
    .where(eq(products.id, existing.id));

  return { 
    success: true, 
    slug, 
    inStock: !existing.inStock 
  };
}

// Update product rating
export async function updateProductRating(slug: string, newRating: number, newReviewCount?: number) {
  const existing = await getProductBySlug(slug);
  if (!existing) {
    throw new Error(`Product with slug "${slug}" not found`);
  }

  const updateData: any = {
    rating: newRating.toFixed(1)
  };

  if (newReviewCount !== undefined) {
    updateData.reviewCount = newReviewCount;
  }

  await requireDb().update(products)
    .set(updateData)
    .where(eq(products.id, existing.id));

  return { success: true, slug, rating: newRating, reviewCount: newReviewCount };
}
