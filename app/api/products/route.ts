import { NextRequest, NextResponse } from 'next/server';
import * as productPersistence from '@/lib/persistence/products';
import { requireAdmin } from "@/lib/admin-auth";
import { refreshProductPages } from "@/lib/refresh-pages";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const { products, source } = await productPersistence.listProducts({
      category: searchParams.get('category') || undefined,
      bestseller: searchParams.get('bestseller') === 'true',
      newArrival: searchParams.get('new') === 'true',
      inStock: searchParams.get('inStock') === 'true',
      limit: parseInt(searchParams.get('limit') || '100'),
      offset: parseInt(searchParams.get('offset') || '0'),
    });

    return NextResponse.json({
      success: true,
      products,
      count: products.length,
      source,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    if (!body.name || !body.category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: name, category' },
        { status: 400 }
      );
    }
    const { product, source } = await productPersistence.createProduct(body);
    refreshProductPages();
    return NextResponse.json({ success: true, product, source }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create product';
    const status = message.includes('already exists') ? 409 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
