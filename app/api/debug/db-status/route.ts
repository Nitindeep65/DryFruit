import { NextResponse } from 'next/server';
import { db, isDatabaseConfigured } from '@/lib/db';
import { orders } from '@/lib/schema';

export async function GET() {
  try {
    if (!isDatabaseConfigured || !db) {
      return NextResponse.json({ 
        success: false, 
        error: 'Database not configured',
        isDatabaseConfigured,
      });
    }

    // Try to query the database
    const allOrders = await db.select().from(orders).limit(10);
    
    return NextResponse.json({ 
      success: true, 
      isDatabaseConfigured: true,
      ordersCount: allOrders.length,
      orders: allOrders.map(o => ({
        id: o.id,
        orderNumber: o.orderNumber,
        guestEmail: o.guestEmail,
        guestName: o.guestName,
        total: o.total,
        orderStatus: o.orderStatus,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt,
      })),
    });
  } catch (error) {
    console.error('[Debug DB] Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Database query failed',
      isDatabaseConfigured,
    }, { status: 500 });
  }
}
