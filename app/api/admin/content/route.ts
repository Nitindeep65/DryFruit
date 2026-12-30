import { NextRequest, NextResponse } from 'next/server';
import { getContent, saveContent } from '@/lib/persistence/content';
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const content = await getContent();
    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Error fetching content:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch content' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const content = await saveContent(body);
    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Error saving content:', error);
    return NextResponse.json({ success: false, error: 'Failed to save content' }, { status: 500 });
  }
}
