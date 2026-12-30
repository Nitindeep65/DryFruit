import { NextResponse } from 'next/server';
import { db, isDatabaseConfigured } from '@/lib/db';
import { products, productVariants, type NewProduct } from '@/lib/schema';
import { products as catalogue } from '@/lib/data';
import { requireAdmin } from "@/lib/admin-auth";
import { refreshProductPages } from "@/lib/refresh-pages";

// GET /api/seed - Check seed status
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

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

// POST /api/seed - Seed database with initial products
export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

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
    
    // The products of lib/data.ts, whose prices are in rupees. The database keeps paise.
    for (const { variants, rating, ...product } of catalogue) {
      const [newProduct] = await db.insert(products).values({
        ...product,
        id: undefined, // The database numbers its own rows.
        category: product.category as NewProduct["category"],
        inStock: variants.some((variant) => variant.inStock),
        rating: String(rating),
      }).returning();

      const variantInserts = variants.map((variant) => ({
        ...variant,
        id: undefined,
        productId: newProduct.id,
        price: Math.round(variant.price * 100),
        compareAtPrice: variant.compareAtPrice ? Math.round(variant.compareAtPrice * 100) : null,
      }));
      await db.insert(productVariants).values(variantInserts);

      results.push({
        id: newProduct.id,
        name: newProduct.name,
        slug: newProduct.slug,
        variantsCount: variantInserts.length
      });
    }
    
    refreshProductPages();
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
