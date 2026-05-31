import { NextRequest, NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    console.log('[Orders API] Fetching orders for email:', email);

    if (!email || !email.includes('@')) {
      return NextResponse.json({ success: false, error: 'Valid email required' }, { status: 400 });
    }

    const { orders } = await orderPersistence.getOrdersByEmail(email);
    
    console.log('[Orders API] Found orders:', orders.length);
    if (orders.length > 0) {
      console.log('[Orders API] First order:', {
        id: orders[0].id,
        orderNumber: orders[0].orderNumber,
        guestEmail: orders[0].guestEmail,
        total: orders[0].total,
      });
    }

    // Normalise amounts from paise → rupees for the frontend
    const normalised = orders.map((o) => ({
      id:            o.id,
      orderNumber:   o.orderNumber,
      date:          o.createdAt,
      orderStatus:   o.orderStatus,
      paymentStatus: o.paymentStatus,
      total:         Math.round(Number(o.total) / 100),
      subtotal:      Math.round(Number(o.subtotal) / 100),
      shippingCost:  Math.round(Number(o.shippingCost) / 100),
      paymentMethod: o.paymentMethod,
      shippingAddress: o.shippingAddress,
      items: (o.items ?? []).map((it) => ({
        id:          it.id,
        productName: it.productName,
        productSlug: it.productSlug,
        quantity:    it.quantity,
        price:       Math.round(Number(it.price) / 100),
        total:       Math.round(Number(it.total) / 100),
        variantDetails: it.variantDetails,
      })),
    }));

    console.log('[Orders API] Returning normalised orders:', normalised.length);
    return NextResponse.json({ success: true, orders: normalised });
  } catch (error) {
    console.error('[Orders] user fetch error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 });
  }
}
