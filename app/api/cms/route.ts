import { NextRequest, NextResponse } from 'next/server';
import { getCmsContent } from '@/lib/persistence/cms';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const section = searchParams.get('section');
    const admin = searchParams.get('admin') === 'true';
    const { data, source } = await getCmsContent(section, admin);
    return NextResponse.json({ success: true, data, source });
  } catch (error) {
    console.error('Error fetching CMS content:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch CMS content' }, { status: 500 });
  }
}
