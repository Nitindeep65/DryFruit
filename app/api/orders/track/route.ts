import { NextRequest, NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get('orderNumber');

    if (!orderNumber) {
      return NextResponse.json({ success: false, error: 'Order number is required' }, { status: 400 });
    }

    // Fetch all orders and find by order number
    const { orders } = await orderPersistence.listOrders({ limit: 1000 });
    const order = orders.find((o) => o.orderNumber.toUpperCase() === orderNumber.toUpperCase());

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // Calculate estimated delivery (3-5 business days from order date)
    const orderDate = new Date(order.createdAt || new Date());
    const estimatedDelivery = new Date(orderDate);
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 5); // 5 business days

    // Build tracking response
    const trackingData = {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      total: order.total,
      createdAt: order.createdAt,
      estimatedDelivery: estimatedDelivery.toISOString(),
      shippingAddress: order.shippingAddress,
      items: order.items || [],
      // Courier integration placeholders (will be populated when integrated with Shiprocket/Delhivery)
      courierPartner: (order as any).courierPartner || null,
      trackingNumber: (order as any).trackingNumber || null,
      trackingUrl: (order as any).trackingUrl || null,
      trackingEvents: (order as any).trackingEvents || null,
    };

    return NextResponse.json({ success: true, order: trackingData });
  } catch (error) {
    console.error('[Orders] track error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch tracking information' }, { status: 500 });
  }
}
