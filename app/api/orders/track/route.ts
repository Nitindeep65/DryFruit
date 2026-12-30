import { NextRequest, NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';
import { safeError } from "@/lib/safe-error";

// Public: anyone with an order number can open this. It must not return a name,
// phone number, email, street address or gift message.
export async function GET(request: NextRequest) {
  try {
    const orderNumber = new URL(request.url).searchParams.get('orderNumber');
    if (!orderNumber || orderNumber.length > 50) {
      return NextResponse.json({ success: false, error: 'Order number is required' }, { status: 400 });
    }

    const order = await orderPersistence.getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    const estimatedDelivery = new Date(order.createdAt || new Date());
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

    const courier = order as { trackingNumber?: string | null; courierName?: string | null };
    return NextResponse.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        total: order.total,
        createdAt: order.createdAt,
        estimatedDelivery: estimatedDelivery.toISOString(),
        shippingAddress: { city: order.shippingAddress.city, state: order.shippingAddress.state },
        items: (order.items ?? []).map((it) => ({
          productName: it.productSlug === 'gift-wrap' ? 'Gift wrap' : it.productName,
          quantity: it.quantity,
          price: it.price,
        })),
        courierPartner: courier.courierName ?? null,
        trackingNumber: courier.trackingNumber ?? null,
      },
    });
  } catch (error) {
    console.error('[Orders] track error:', safeError(error));
    return NextResponse.json({ success: false, error: 'Failed to fetch tracking information' }, { status: 500 });
  }
}
