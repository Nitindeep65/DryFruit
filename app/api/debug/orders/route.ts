import { NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';

export async function GET() {
  try {
    const { orders } = await orderPersistence.listOrders({ limit: 100 });
    
    const debug = orders.map(o => ({
      id: o.id,
      orderNumber: o.orderNumber,
      guestEmail: o.guestEmail,
      guestName: o.guestName,
      total: o.total,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt,
    }));
    
    return NextResponse.json({ 
      success: true, 
      totalOrders: orders.length,
      orders: debug 
    });
  } catch (error) {
    console.error('[Debug] Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 });
  }
}
