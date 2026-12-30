import { NextRequest, NextResponse } from 'next/server';
import { getCustomer } from '@/lib/customer-auth';
import * as orderPersistence from '@/lib/persistence/orders';
import { safeError } from "@/lib/safe-error";

// Returns the signed-in customer's own orders. Who they are comes from their
// verified sign-in token, never from the URL.
export async function GET(request: NextRequest) {
  try {
    const customer = await getCustomer(request);
    if (!customer) {
      return NextResponse.json({ success: false, error: 'Please sign in to see your orders' }, { status: 401 });
    }

    const { orders } = await orderPersistence.getOrdersForCustomer(customer);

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

    return NextResponse.json({ success: true, orders: normalised });
  } catch (error) {
    console.error('[Orders] user fetch error:', safeError(error));
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 });
  }
}
