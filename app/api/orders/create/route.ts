import { NextRequest, NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log('[Orders Create API] Received order creation request:', {
      guestName: body.guestName,
      guestEmail: body.guestEmail,
      guestPhone: body.guestPhone,
      total: body.total,
    });

    // Basic validation
    if (!body || !body.shippingAddress || !Array.isArray(body.items) || typeof body.total !== 'number') {
      return NextResponse.json({ success: false, error: 'Invalid order payload' }, { status: 400 });
    }

    const { guestName, guestEmail, guestPhone, shippingAddress, subtotal = 0, shippingCost = 0, total, paymentMethod = null, items } = body;

    const { order } = await orderPersistence.createOrder({
      guestName,
      guestEmail,
      guestPhone,
      shippingAddress,
      subtotal,
      shippingCost,
      total,
      paymentMethod,
      items,
    });

    console.log('[Orders Create API] Order created successfully:', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      guestEmail: order.guestEmail,
    });

    return NextResponse.json({ success: true, orderId: order.id, orderNumber: order.orderNumber, total: order.total });
  } catch (err) {
    console.error('[Orders] create error:', err);
    return NextResponse.json({ success: false, error: 'Failed to create order' }, { status: 500 });
  }
}
