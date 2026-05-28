import { NextResponse } from 'next/server';
import { db, isDatabaseConfigured } from '@/lib/db';
import { products, productVariants } from '@/lib/schema';
import { eq, sql } from 'drizzle-orm';

// GET /api/seed - Check seed status
export async function GET() {
  if (!isDatabaseConfigured || !db) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    const count = await db.$count(products);
    
    return NextResponse.json({
      success: true,
      message: count > 0 ? 'Database already seeded' : 'Ready to seed',
      productCount: count,
      note: 'Send POST request to actually seed the database'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

// Seed data from lib/data.ts
const seedProducts = [
  {
    slug: "kashmiri-walnuts",
    name: "Kashmiri Walnuts",
    shortDescription: "Premium light-amber walnuts from Kashmir Valley",
    description: "Hand-picked from the pristine orchards of Kashmir Valley, these premium walnuts are known for their light-amber kernels, sweet taste, and high oil content. Every batch is lab-tested for aflatoxins and moisture content.",
    category: "nuts",
    origin: "Kashmir Valley, India",
    images: ["/walnut.webp"],
    isBestseller: true,
    isNew: false,
    inStock: true,
    nutritionFacts: { servingSize: "30g", calories: 185, protein: 4.3, fats: 18.5, carbs: 3.9, fiber: 1.9 },
    ingredients: ["Walnuts"],
    allergens: ["Tree nuts"],
    certifications: ["FSSAI", "ISO 22000"],
    goals: ["brain-health", "heart-health", "protein"],
    rating: "4.8",
    reviewCount: 1247,
    tags: ["walnuts", "kashmiri", "premium"],
    pairsWith: ["kashmiri-almonds", "trail-mix"],
    variants: [
      { sku: "WAL-250-P", weight: 250, weightUnit: "g", grade: "Premium", price: 39900, compareAtPrice: 49900, inStock: true },
      { sku: "WAL-500-P", weight: 500, weightUnit: "g", grade: "Premium", price: 74900, compareAtPrice: 89900, inStock: true },
      { sku: "WAL-1000-P", weight: 1000, weightUnit: "g", grade: "Premium", price: 139900, compareAtPrice: 169900, inStock: true }
    ]
  },
  {
    slug: "kashmiri-almonds",
    name: "Kashmiri Mamra Almonds",
    shortDescription: "Rare mamra almonds with higher oil content",
    description: "Kashmiri Mamra almonds are prized for their unique shape, crunchier texture, and higher oil content compared to regular almonds. These are sourced directly from orchardists in the Kashmir Valley.",
    category: "nuts",
    origin: "Budgam, Kashmir",
    images: ["/almond.webp"],
    isBestseller: true,
    isNew: false,
    inStock: true,
    nutritionFacts: { servingSize: "30g", calories: 170, protein: 6, fats: 15, carbs: 6, fiber: 3.5 },
    ingredients: ["Almonds"],
    allergens: ["Tree nuts"],
    certifications: ["FSSAI"],
    goals: ["brain-health", "heart-health", "skin-health"],
    rating: "4.7",
    reviewCount: 892,
    tags: ["almonds", "mamra", "kashmiri"],
    pairsWith: ["kashmiri-walnuts"],
    variants: [
      { sku: "ALM-250-P", weight: 250, weightUnit: "g", grade: "Premium", price: 44900, compareAtPrice: 54900, inStock: true },
      { sku: "ALM-500-P", weight: 500, weightUnit: "g", grade: "Premium", price: 84900, compareAtPrice: 99900, inStock: true }
    ]
  },
  {
    slug: "premium-cashews",
    name: "Premium Whole Cashews (W320)",
    shortDescription: "Export-grade W320 cashews from Goa",
    description: "These W320 grade cashews are the gold standard in the industry — whole, uniform in size, and with that characteristic creamy, buttery flavor that makes them impossible to stop eating.",
    category: "nuts",
    origin: "Goa, India",
    images: ["/cashew.webp"],
    isBestseller: false,
    isNew: false,
    inStock: true,
    nutritionFacts: { servingSize: "30g", calories: 165, protein: 5, fats: 13, carbs: 9, fiber: 1 },
    ingredients: ["Cashews"],
    allergens: ["Tree nuts"],
    certifications: ["FSSAI"],
    goals: ["energy", "protein"],
    rating: "4.6",
    reviewCount: 567,
    tags: ["cashews", "w320", "goa"],
    pairsWith: [],
    variants: [
      { sku: "CAS-250-P", weight: 250, weightUnit: "g", grade: "W320", price: 34900, compareAtPrice: 42900, inStock: true },
      { sku: "CAS-500-P", weight: 500, weightUnit: "g", grade: "W320", price: 64900, compareAtPrice: 79900, inStock: true }
    ]
  },
  {
    slug: "medjool-dates",
    name: "Medjool Dates",
    shortDescription: "Large, soft dates from Rajasthan",
    description: "Known as the 'king of dates,' Medjool dates are prized for their large size, soft texture, and rich caramel-like flavor. A natural energy booster perfect for snacking.",
    category: "dried-fruits",
    origin: "Rajasthan, India",
    images: ["/dates.webp"],
    isBestseller: false,
    isNew: true,
    inStock: true,
    nutritionFacts: { servingSize: "30g", calories: 85, protein: 0.7, fats: 0, carbs: 22, fiber: 2 },
    ingredients: ["Dates"],
    allergens: [],
    certifications: ["FSSAI", "Organic India"],
    goals: ["energy", "digestive-health"],
    rating: "4.9",
    reviewCount: 423,
    tags: ["dates", "medjool", "natural-sweetener"],
    pairsWith: [],
    variants: [
      { sku: "DAT-250-P", weight: 250, weightUnit: "g", grade: "Premium", price: 29900, compareAtPrice: 34900, inStock: true },
      { sku: "DAT-500-P", weight: 500, weightUnit: "g", grade: "Premium", price: 54900, compareAtPrice: 64900, inStock: true }
    ]
  }
];

// POST /api/seed - Seed database with initial products
export async function POST() {
  if (!isDatabaseConfigured || !db) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    // Check if products already exist
    const existingCount = await db.$count(products);
    
    if (existingCount > 0) {
      return NextResponse.json({
        success: false,
        message: 'Database already has products. Skipping seed.',
        count: existingCount
      }, { status: 400 });
    }
    
    const results = [];
    
    for (const product of seedProducts) {
      // Create product
      const [newProduct] = await db.insert(products).values({
        slug: product.slug,
        name: product.name,
        shortDescription: product.shortDescription,
        description: product.description,
        category: product.category as any,
        origin: product.origin,
        images: product.images,
        isBestseller: product.isBestseller,
        isNew: product.isNew,
        inStock: product.inStock,
        nutritionFacts: product.nutritionFacts,
        ingredients: product.ingredients,
        allergens: product.allergens,
        certifications: product.certifications,
        goals: product.goals,
        rating: product.rating,
        reviewCount: product.reviewCount,
        tags: product.tags,
        pairsWith: product.pairsWith
      }).returning();
      
      // Create variants
      const variantInserts = product.variants.map(variant => ({
        productId: newProduct.id,
        sku: variant.sku,
        weight: variant.weight,
        weightUnit: variant.weightUnit,
        grade: variant.grade,
        price: variant.price,
        compareAtPrice: variant.compareAtPrice,
        inStock: variant.inStock
      }));
      
      await db.insert(productVariants).values(variantInserts);
      
      results.push({
        id: newProduct.id,
        name: newProduct.name,
        slug: newProduct.slug,
        variantsCount: variantInserts.length
      });
    }
    
    return NextResponse.json({
      success: true,
      message: `Seeded ${results.length} products successfully`,
      products: results
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to seed database', details: String(error) },
      { status: 500 }
    );
  }
}
