import { NextRequest, NextResponse } from 'next/server';
import { getContent, saveContent } from '@/lib/persistence/content';

export async function GET() {
  try {
    const content = await getContent();
    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Error fetching content:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch content' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const content = await saveContent(body);
    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Error saving content:', error);
    return NextResponse.json({ success: false, error: 'Failed to save content' }, { status: 500 });
  }
}
