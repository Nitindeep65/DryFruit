import { NextResponse } from 'next/server';
import { db, isDatabaseConfigured } from '@/lib/db';

export async function GET() {
  const dbUrl = process.env.DATABASE_URL;

  // Mask credentials for safe logging
  let maskedUrl = 'not set';
  if (dbUrl) {
    try {
      const u = new URL(dbUrl);
      maskedUrl = `${u.protocol}//${u.username}:***@${u.host}${u.pathname}?${u.searchParams}`;
    } catch {
      maskedUrl = '[invalid URL]';
    }
  }

  const env = {
    DATABASE_URL: maskedUrl,
    NODE_ENV: process.env.NODE_ENV,
    VERCEL: process.env.VERCEL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    VERCEL_REGION: process.env.VERCEL_REGION,
    isDatabaseConfigured,
  };

  if (!isDatabaseConfigured || !db) {
    return NextResponse.json({
      success: false,
      error: 'DATABASE_URL is not set or could not connect. Add it in Vercel → Project → Settings → Environment Variables.',
      env,
    }, { status: 503 });
  }

  try {
    // Simple connectivity check — count products
    const result = await db.execute('SELECT COUNT(*) AS count FROM products' as any);
    const productCount = (result as any)?.[0]?.count ?? 'unknown';

    return NextResponse.json({
      success: true,
      message: 'Database is connected and working ✓',
      productCount,
      env,
    });
  } catch (error) {
    console.error('[Debug DB] Query error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Database query failed',
      env,
    }, { status: 500 });
  }
}
