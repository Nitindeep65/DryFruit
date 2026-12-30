import { NextResponse } from 'next/server';
import { sql, isDatabaseConfigured } from '@/lib/db';
import { requireAdmin } from "@/lib/admin-auth";

// GET /api/test-db - Test database connection
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!isDatabaseConfigured || !sql) {
    return NextResponse.json({
      success: true,
      message: 'Using file-based storage (no DATABASE_URL)',
      databaseUrl: 'Not configured',
    });
  }
  try {
    const result = await sql`SELECT NOW() as current_time` as { current_time: string }[];
    
    return NextResponse.json({
      success: true,
      message: 'Database connected successfully',
      timestamp: result[0]?.current_time,
      databaseUrl: process.env.DATABASE_URL ? 'Configured' : 'Not configured'
    });
  } catch (error) {
    console.error('Database connection error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to connect to database',
        details: String(error),
        databaseUrl: process.env.DATABASE_URL ? 'Configured (check if valid)' : 'Not configured'
      },
      { status: 500 }
    );
  }
}
