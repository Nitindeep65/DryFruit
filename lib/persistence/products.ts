import { db, isDatabaseConfigured } from "@/lib/db";
import { products, productVariants } from "@/lib/schema";
import { products as seedProducts } from "@/lib/data";
import { readJsonFile, writeJsonFile } from "@/lib/file-store";
import { eq, desc, asc } from "drizzle-orm";

export type StoredVariant = {
  id: number;
  productId: number;
  sku: string;
  weight: number;
  weightUnit: string;
  grade: string | null;
  price: number;
  compareAtPrice: number | null;
  inStock: boolean;
  createdAt?: string;
};

export type StoredProduct = {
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
  nutritionFacts: Record<string, unknown> | null;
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
  variants: StoredVariant[];
};

type ProductsFile = {
  products: StoredProduct[];
  nextProductId: number;
  nextVariantId: number;
};

const FILE = "products.json";

function now() {
  return new Date().toISOString();
}

function seedFromData(): ProductsFile {
  const items: StoredProduct[] = seedProducts.map((p, index) => {
    const id = index + 1;
    return {
      id,
      slug: p.slug,
      name: p.name,
      shortDescription: p.shortDescription || null,
      description: p.description || null,
      category: p.category,
      origin: p.origin || null,
      images: p.images || [],
      isBestseller: !!p.isBestseller,
      isNew: !!p.isNew,
      inStock: p.variants.some((v) => v.inStock),
      nutritionFacts: p.nutritionFacts as unknown as Record<string, unknown> | null,
      ingredients: p.ingredients || [],
      allergens: p.allergens || [],
      certifications: p.certifications || [],
      goals: p.goals || [],
      rating: String(p.rating ?? 0),
      reviewCount: p.reviewCount ?? 0,
      tags: p.tags || [],
      pairsWith: p.pairsWith || [],
      createdAt: now(),
      updatedAt: now(),
      variants: p.variants.map((v, vi) => ({
        id: id * 100 + vi + 1,
        productId: id,
        sku: v.sku,
        weight: v.weight,
        weightUnit: v.weightUnit || "g",
        grade: v.grade || "premium",
        price: Math.round(v.price * 100),
        compareAtPrice: v.compareAtPrice ? Math.round(v.compareAtPrice * 100) : null,
        inStock: v.inStock,
        createdAt: now(),
      })),
    };
  });
  const maxVariantId = Math.max(...items.flatMap((p) => p.variants.map((v) => v.id)), 0);
  return { products: items, nextProductId: items.length + 1, nextVariantId: maxVariantId + 1 };
}

async function loadFile(): Promise<ProductsFile> {
  const data = await readJsonFile<ProductsFile | null>(FILE, null as unknown as ProductsFile);
  if (!data?.products?.length) {
    const seeded = seedFromData();
    await writeJsonFile(FILE, seeded);
    return seeded;
  }
  return data;
}

async function saveFile(data: ProductsFile) {
  await writeJsonFile(FILE, data);
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function uniqueSlug(base: string, existing: StoredProduct[], excludeId?: number) {
  let slug = base;
  let n = 1;
  while (existing.some((p) => p.slug === slug && p.id !== excludeId)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

function mapVariants(
  productId: number,
  variants: Array<{
    sku?: string;
    weight: number;
    weightUnit?: string;
    grade?: string;
    price: number;
    compareAtPrice?: number;
    inStock?: boolean;
  }>,
  startId: number
) {
  return variants.map((variant, i) => ({
    id: startId + i,
    productId,
    sku: variant.sku || `SKU-${Date.now()}-${i}`,
    weight: variant.weight,
    weightUnit: variant.weightUnit || "g",
    grade: variant.grade || "premium",
    price: typeof variant.price === "number" && variant.price > 1000
      ? Math.round(variant.price)
      : Math.round(variant.price * 100),
    compareAtPrice: variant.compareAtPrice
      ? (variant.compareAtPrice > 1000
          ? Math.round(variant.compareAtPrice)
          : Math.round(variant.compareAtPrice * 100))
      : null,
    inStock: variant.inStock !== undefined ? variant.inStock : true,
    createdAt: now(),
  }));
}

// ─── File-backed operations ───────────────────────────────────────────────────

async function fileList(options?: {
  category?: string;
  bestseller?: boolean;
  newArrival?: boolean;
  inStock?: boolean;
  limit?: number;
  offset?: number;
}) {
  const file = await loadFile();
  let list = [...file.products];
  if (options?.category && options.category !== "all") {
    list = list.filter((p) => p.category === options.category);
  }
  if (options?.bestseller) list = list.filter((p) => p.isBestseller);
  if (options?.newArrival) list = list.filter((p) => p.isNew);
  if (options?.inStock) list = list.filter((p) => p.inStock);
  const offset = options?.offset ?? 0;
  const limit = options?.limit ?? 100;
  return list.slice(offset, offset + limit);
}

async function fileGetBySlug(slug: string) {
  const file = await loadFile();
  return file.products.find((p) => p.slug === slug) ?? null;
}

async function fileCreate(body: Record<string, unknown>) {
  const file = await loadFile();
  const baseSlug = (body.slug as string) || slugify(String(body.name));
  const slug = uniqueSlug(baseSlug, file.products);
  const id = file.nextProductId++;
  const variants = Array.isArray(body.variants) ? body.variants : [];
  const variantStart = file.nextVariantId;
  const mappedVariants = mapVariants(id, variants as Parameters<typeof mapVariants>[1], variantStart);
  file.nextVariantId = variantStart + mappedVariants.length;

  const product: StoredProduct = {
    id,
    slug,
    name: String(body.name),
    shortDescription: (body.shortDescription as string) || null,
    description: (body.description as string) || null,
    category: String(body.category),
    origin: (body.origin as string) || null,
    images: (body.images as string[]) || [],
    isBestseller: !!body.isBestseller,
    isNew: !!body.isNew,
    inStock: body.inStock !== undefined ? !!body.inStock : true,
    nutritionFacts: (body.nutritionFacts as Record<string, unknown>) || null,
    ingredients: (body.ingredients as string[]) || [],
    allergens: (body.allergens as string[]) || [],
    certifications: (body.certifications as string[]) || [],
    goals: (body.goals as string[]) || [],
    rating: String(body.rating ?? "0"),
    reviewCount: Number(body.reviewCount ?? 0),
    tags: (body.tags as string[]) || [],
    pairsWith: (body.pairsWith as string[]) || [],
    createdAt: now(),
    updatedAt: now(),
    variants: mappedVariants,
  };

  file.products.unshift(product);
  await saveFile(file);
  return product;
}

async function fileUpdate(slug: string, body: Record<string, unknown>) {
  const file = await loadFile();
  const idx = file.products.findIndex((p) => p.slug === slug);
  if (idx < 0) return null;
  const existing = file.products[idx];

  if (body.slug && body.slug !== slug) {
    existing.slug = uniqueSlug(String(body.slug), file.products, existing.id);
  }
  if (body.name !== undefined) existing.name = String(body.name);
  if (body.shortDescription !== undefined) existing.shortDescription = body.shortDescription as string | null;
  if (body.description !== undefined) existing.description = body.description as string | null;
  if (body.category !== undefined) existing.category = String(body.category);
  if (body.origin !== undefined) existing.origin = body.origin as string | null;
  if (body.images !== undefined) existing.images = body.images as string[];
  if (body.isBestseller !== undefined) existing.isBestseller = !!body.isBestseller;
  if (body.isNew !== undefined) existing.isNew = !!body.isNew;
  if (body.inStock !== undefined) existing.inStock = !!body.inStock;
  if (body.nutritionFacts !== undefined) existing.nutritionFacts = body.nutritionFacts as Record<string, unknown>;
  if (body.ingredients !== undefined) existing.ingredients = body.ingredients as string[];
  if (body.allergens !== undefined) existing.allergens = body.allergens as string[];
  if (body.certifications !== undefined) existing.certifications = body.certifications as string[];
  if (body.goals !== undefined) existing.goals = body.goals as string[];
  if (body.rating !== undefined) existing.rating = String(body.rating);
  if (body.reviewCount !== undefined) existing.reviewCount = Number(body.reviewCount);
  if (body.tags !== undefined) existing.tags = body.tags as string[];
  if (body.pairsWith !== undefined) existing.pairsWith = body.pairsWith as string[];

  if (Array.isArray(body.variants)) {
    const variantStart = file.nextVariantId;
    existing.variants = mapVariants(
      existing.id,
      body.variants as Parameters<typeof mapVariants>[1],
      variantStart
    );
    file.nextVariantId = variantStart + existing.variants.length;
  }

  existing.updatedAt = now();
  file.products[idx] = existing;
  await saveFile(file);
  return existing;
}

async function fileDelete(slug: string) {
  const file = await loadFile();
  const before = file.products.length;
  file.products = file.products.filter((p) => p.slug !== slug);
  if (file.products.length === before) return false;
  await saveFile(file);
  return true;
}

// ─── Public API (DB first, file fallback) ─────────────────────────────────────

export async function listProducts(options?: Parameters<typeof fileList>[0]) {
  if (isDatabaseConfigured && db) {
    const all = await db.query.products.findMany({
      limit: options?.limit ?? 100,
      offset: options?.offset ?? 0,
      orderBy: desc(products.createdAt),
      with: { variants: true },
    });
    let filtered = all;
    if (options?.category && options.category !== "all") {
      filtered = filtered.filter((p) => p.category === options.category);
    }
    if (options?.bestseller) filtered = filtered.filter((p) => p.isBestseller);
    if (options?.newArrival) filtered = filtered.filter((p) => p.isNew);
    if (options?.inStock) filtered = filtered.filter((p) => p.inStock);
    return { products: filtered, source: "database" as const };
  }
  const list = await fileList(options);
  return { products: list, source: "file" as const };
}

export async function getProductBySlug(slug: string) {
  if (isDatabaseConfigured && db) {
    const product = await db.query.products.findFirst({
      where: eq(products.slug, slug),
      with: { variants: true },
    });
    return product ? { product, source: "database" as const } : null;
  }
  const product = await fileGetBySlug(slug);
  return product ? { product, source: "file" as const } : null;
}

export async function createProduct(body: Record<string, unknown>) {
  if (!body.name || !body.category) {
    throw new Error("Missing required fields: name, category");
  }
  if (isDatabaseConfigured && db) {
    const slug = (body.slug as string) || slugify(String(body.name));
    const existing = await db.query.products.findFirst({ where: eq(products.slug, slug) });
    if (existing) throw new Error("Product with this slug already exists");

    const [newProduct] = await db.insert(products).values({
      slug,
      name: String(body.name),
      shortDescription: (body.shortDescription as string) || null,
      description: (body.description as string) || null,
      category: body.category as typeof products.$inferInsert.category,
      origin: (body.origin as string) || null,
      images: (body.images as string[]) || [],
      isBestseller: !!body.isBestseller,
      isNew: !!body.isNew,
      inStock: body.inStock !== undefined ? !!body.inStock : true,
      nutritionFacts: (body.nutritionFacts as typeof products.$inferInsert.nutritionFacts) || null,
      ingredients: (body.ingredients as string[]) || [],
      allergens: (body.allergens as string[]) || [],
      certifications: (body.certifications as string[]) || [],
      goals: (body.goals as string[]) || [],
      rating: String(body.rating ?? "0"),
      reviewCount: Number(body.reviewCount ?? 0),
      tags: (body.tags as string[]) || [],
      pairsWith: (body.pairsWith as string[]) || [],
    }).returning();

    if (Array.isArray(body.variants) && body.variants.length > 0) {
      const variantInserts = (body.variants as Array<Record<string, unknown>>).map((variant) => ({
        productId: newProduct.id,
        sku: (variant.sku as string) || `SKU-${Date.now()}`,
        weight: Number(variant.weight),
        weightUnit: (variant.weightUnit as string) || "g",
        grade: (variant.grade as string) || "premium",
        price: Math.round(Number(variant.price) * 100),
        compareAtPrice: variant.compareAtPrice
          ? Math.round(Number(variant.compareAtPrice) * 100)
          : null,
        inStock: variant.inStock !== undefined ? !!variant.inStock : true,
      }));
      await db.insert(productVariants).values(variantInserts);
    }

    const complete = await db.query.products.findFirst({
      where: eq(products.id, newProduct.id),
      with: { variants: true },
    });
    return { product: complete, source: "database" as const };
  }

  const product = await fileCreate({ ...body, slug: body.slug || slugify(String(body.name)) });
  return { product, source: "file" as const };
}

export async function updateProduct(slug: string, body: Record<string, unknown>) {
  if (isDatabaseConfigured && db) {
    const existing = await db.query.products.findFirst({ where: eq(products.slug, slug) });
    if (!existing) return null;

    await db.update(products)
      .set({
        name: body.name !== undefined ? String(body.name) : existing.name,
        shortDescription: body.shortDescription !== undefined ? (body.shortDescription as string) : existing.shortDescription,
        description: body.description !== undefined ? (body.description as string) : existing.description,
        category: body.category !== undefined ? (body.category as typeof existing.category) : existing.category,
        origin: body.origin !== undefined ? (body.origin as string) : existing.origin,
        images: body.images !== undefined ? (body.images as string[]) : existing.images,
        isBestseller: body.isBestseller !== undefined ? !!body.isBestseller : existing.isBestseller,
        isNew: body.isNew !== undefined ? !!body.isNew : existing.isNew,
        inStock: body.inStock !== undefined ? !!body.inStock : existing.inStock,
        nutritionFacts: body.nutritionFacts !== undefined
          ? (body.nutritionFacts as typeof products.$inferInsert.nutritionFacts)
          : existing.nutritionFacts,
        ingredients: body.ingredients !== undefined ? (body.ingredients as string[]) : existing.ingredients,
        allergens: body.allergens !== undefined ? (body.allergens as string[]) : existing.allergens,
        certifications: body.certifications !== undefined ? (body.certifications as string[]) : existing.certifications,
        goals: body.goals !== undefined ? (body.goals as string[]) : existing.goals,
        rating: body.rating !== undefined ? String(body.rating) : existing.rating,
        reviewCount: body.reviewCount !== undefined ? Number(body.reviewCount) : existing.reviewCount,
        tags: body.tags !== undefined ? (body.tags as string[]) : existing.tags,
        pairsWith: body.pairsWith !== undefined ? (body.pairsWith as string[]) : existing.pairsWith,
        updatedAt: new Date(),
      })
      .where(eq(products.id, existing.id));

    if (Array.isArray(body.variants)) {
      await db.delete(productVariants).where(eq(productVariants.productId, existing.id));
      const variantInserts = (body.variants as Array<Record<string, unknown>>).map((variant) => ({
        productId: existing.id,
        sku: (variant.sku as string) || `SKU-${Date.now()}`,
        weight: Number(variant.weight),
        weightUnit: (variant.weightUnit as string) || "g",
        grade: (variant.grade as string) || "premium",
        price: Math.round(Number(variant.price) * 100),
        compareAtPrice: variant.compareAtPrice
          ? Math.round(Number(variant.compareAtPrice) * 100)
          : null,
        inStock: variant.inStock !== undefined ? !!variant.inStock : true,
      }));
      if (variantInserts.length) await db.insert(productVariants).values(variantInserts);
    }

    const complete = await db.query.products.findFirst({
      where: eq(products.id, existing.id),
      with: { variants: true },
    });
    return { product: complete, source: "database" as const };
  }

  const product = await fileUpdate(slug, body);
  return product ? { product, source: "file" as const } : null;
}

export async function deleteProduct(slug: string) {
  if (isDatabaseConfigured && db) {
    const existing = await db.query.products.findFirst({ where: eq(products.slug, slug) });
    if (!existing) return false;
    await db.delete(products).where(eq(products.id, existing.id));
    return true;
  }
  return fileDelete(slug);
}
