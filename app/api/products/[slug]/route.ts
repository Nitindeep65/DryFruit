import { NextRequest, NextResponse } from 'next/server';
import * as productPersistence from '@/lib/persistence/products';
import { requireAdmin } from "@/lib/admin-auth";
import { packProblem } from "@/lib/price-check";
import { refreshProductPages } from "@/lib/refresh-pages";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const result = await productPersistence.getProductBySlug(slug);
    if (!result) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, product: result.product, source: result.source });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ success: false, error: 'The product could not be read. Please try again.' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { slug } = await params;
    const body = await request.json();
    const problem = packProblem(body.variants);
    if (problem) return NextResponse.json({ success: false, error: problem }, { status: 400 });
    const result = await productPersistence.updateProduct(slug, body);
    if (!result) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }
    refreshProductPages();
    return NextResponse.json({ success: true, product: result.product, source: result.source });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ success: false, error: 'The product could not be saved. It is as before.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { slug } = await params;
    const deleted = await productPersistence.deleteProduct(slug);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }
    refreshProductPages();
    return NextResponse.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ success: false, error: 'The product could not be deleted. It is still there.' }, { status: 500 });
  }
}
