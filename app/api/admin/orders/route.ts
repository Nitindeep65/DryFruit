import { NextRequest, NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';
import { requireAdmin } from "@/lib/admin-auth";
import { findParcelErrors } from "@/lib/couriers";
import { STAGES, type Stage } from "@/lib/order-stage";
import { safeError } from "@/lib/safe-error";

const PAGE = 50;
const MOST = 500;
/** What the admin may set. "refunded" is written by the payment check only. */
const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

/** One page of the list. A POST, because a search can be a customer's phone or email, and addresses end up in the host's log. */
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { stage, search, offset, limit } = Object(await request.json().catch(() => null));
    const page = Number.isInteger(limit) ? Math.min(Math.max(limit, PAGE), MOST) : PAGE;
    const [{ orders }, counts, usualCourier] = await Promise.all([
      orderPersistence.listOrders({
        stage: typeof stage === 'string' && Object.hasOwn(STAGES, stage) ? (stage as Stage) : undefined,
        search: typeof search === 'string' ? search.slice(0, 100) : undefined,
        // One more than shown, to know if there are older ones.
        limit: page + 1,
        offset: Number.isInteger(offset) && offset > 0 ? offset : 0,
      }),
      orderPersistence.countOrders(),
      orderPersistence.lastCourier(),
    ]);
    return NextResponse.json({ success: true, orders: orders.slice(0, page), hasMore: orders.length > page, counts, usualCourier });
  } catch (error) {
    console.error('Error fetching orders:', safeError(error));
    return NextResponse.json({ success: false, error: 'The orders could not be read. Please try again.' }, { status: 500 });
  }
}

/** Takes `status`, `parcel: { courierName, trackingNumber }` or both. A parcel of two nulls takes the number off again. */
export async function PATCH(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { orderId, status, parcel } = Object(await request.json().catch(() => null));
    if (!Number.isInteger(orderId) || (status === undefined && !parcel) || (status !== undefined && !STATUSES.includes(status))) {
      return NextResponse.json({ success: false, error: 'This change is not known. Load the page again.' }, { status: 400 });
    }
    const { courierName, trackingNumber } = Object(parcel);
    const [error] = parcel ? Object.values(findParcelErrors({ courierName, trackingNumber })) : [];
    if (error) return NextResponse.json({ success: false, error }, { status: 400 });

    const ok = await orderPersistence.updateOrder(orderId, { ...(status && { orderStatus: status }), ...(parcel && { courierName, trackingNumber }) });
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Order updated' });
  } catch (error) {
    console.error('Error updating order:', safeError(error));
    return NextResponse.json({ success: false, error: 'The order could not be changed. It is as before.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    if (!orderId) {
      return NextResponse.json({ success: false, error: 'Which order? Load the page again.' }, { status: 400 });
    }
    const ok = await orderPersistence.deleteOrder(Number(orderId));
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Order deleted' });
  } catch (error) {
    console.error('Error deleting order:', safeError(error));
    return NextResponse.json({ success: false, error: 'The order could not be deleted. It is still there.' }, { status: 500 });
  }
}
