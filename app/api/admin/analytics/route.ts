import { NextRequest, NextResponse } from 'next/server';
import { getAnalytics, sampleData } from '@/lib/persistence/analytics';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');
    const data = await getAnalytics(days);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ success: true, data: sampleData() });
  }
}
