import { NextRequest, NextResponse } from 'next/server';
import * as orderPersistence from '@/lib/persistence/orders';
import { askOrderPayment, inTime, isPriceOver, normalizeEnv, razorpayClient } from '@/lib/razorpay';
import { safeError } from "@/lib/safe-error";

function keyMode(keyId: string) {
  if (keyId.startsWith('rzp_live_')) return 'live';
  if (keyId.startsWith('rzp_test_')) return 'test';
  return 'unknown';
}

function keySuffix(keyId: string) {
  return keyId.length >= 4 ? keyId.slice(-4) : keyId;
}

export async function POST(request: NextRequest) {
  try {
    const keyId = normalizeEnv(process.env.RAZORPAY_KEY_ID);
    const keySecret = normalizeEnv(process.env.RAZORPAY_KEY_SECRET);
    const serverMode = keyMode(keyId);
    const serverSuffix = keySuffix(keyId);

    if (!keyId || !keySecret) {
      console.error('[Razorpay] Missing server credentials in environment');
      return NextResponse.json(
        {
          success: false,
          error: 'Razorpay is not configured on server',
        },
        { status: 500 }
      );
    }

    const razorpay = razorpayClient({ keyId, keySecret });

    console.info(`[Razorpay] create-order key mode=${serverMode}, key suffix=${serverSuffix}`);

    const body = await request.json().catch(() => ({}));
    const { orderNumber, internalOrderId, clientKeyId } = body;

    const normalizedClientKeyId = normalizeEnv(typeof clientKeyId === 'string' ? clientKeyId : '');
    if (normalizedClientKeyId && normalizedClientKeyId !== keyId) {
      const clientMode = keyMode(normalizedClientKeyId);
      const clientSuffix = keySuffix(normalizedClientKeyId);
      console.error(`[Razorpay] client/server key mismatch: client mode=${clientMode}, suffix=${clientSuffix}; server mode=${serverMode}, suffix=${serverSuffix}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Payment configuration mismatch. Please redeploy after updating Razorpay environment variables.',
        },
        { status: 500 }
      );
    }

    // The amount comes from our own saved order, never from the browser. The order
    // number must match too, so an order cannot be reached by guessing its id.
    const saved = Number.isInteger(internalOrderId) && internalOrderId > 0 && internalOrderId <= 2147483647
      ? await orderPersistence.getOrderById(internalOrderId)
      : null;
    if (!saved || saved.orderNumber !== orderNumber) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    const canBePaid = saved.paymentStatus === 'pending' && saved.orderStatus !== 'cancelled';
    if (!canBePaid || isPriceOver(saved)) {
      // A payment that was begun in time may still arrive, so ask before the order is cancelled.
      if (canBePaid && ['unpaid', 'closed'].includes(await askOrderPayment(razorpay, saved))) await orderPersistence.cancelUnpaidOrder(saved.id);
      return NextResponse.json({ success: false, error: 'This order can no longer be paid for' }, { status: 409 });
    }
    // Razorpay does not accept less than ₹1.
    if (saved.total < 100) {
      return NextResponse.json({ success: false, error: 'Order total is too low to pay online' }, { status: 400 });
    }
    // Paying again after a failed attempt uses the same Razorpay order.
    if (saved.razorpayOrderId) {
      return NextResponse.json({
        success: true,
        order_id: saved.razorpayOrderId,
        amount: saved.total,
        currency: 'INR',
      });
    }

    const order = await inTime(razorpay.orders.create({
      amount: saved.total,
      currency: 'INR',
      receipt: saved.orderNumber,
    }));

    // Without this link the payment could not be matched to the order, so a
    // failure here must stop the payment.
    const linked = await orderPersistence.linkRazorpayOrder(saved.id, order.id);
    if (!linked) throw new Error(`Could not link Razorpay order to order ${saved.id}`);

    return NextResponse.json({
      success:   true,
      // Not always this one: a second click at the same moment can have been first.
      order_id:  linked,
      amount:    order.amount,
      currency:  order.currency,
    });
  } catch (error: unknown) {
    console.error('[Razorpay] create-order error:', safeError(error));

    const maybeRzpError = error as {
      statusCode?: number;
      error?: { description?: string; code?: string };
    };

    const status = typeof maybeRzpError.statusCode === 'number' ? maybeRzpError.statusCode : 500;
    // Only Razorpay's own description is written for customers. Other errors can
    // contain database details.
    const message = maybeRzpError.error?.description || 'Failed to create order';

    if (status === 401) {
      const safeKeyId = normalizeEnv(process.env.RAZORPAY_KEY_ID);
      const safeMode = keyMode(safeKeyId);
      const safeSuffix = keySuffix(safeKeyId);
      console.error(`[Razorpay] 401 auth failed with server key mode=${safeMode}, suffix=${safeSuffix}`);
    }

    return NextResponse.json({ success: false, error: message }, { status });
  }
}
