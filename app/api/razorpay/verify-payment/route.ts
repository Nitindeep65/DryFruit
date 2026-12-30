import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import * as orderPersistence from '@/lib/persistence/orders';
import { completePayment, inTime, paymentMatchesOrder, razorpayClient, razorpayKeys } from '@/lib/razorpay';
import { safeError } from "@/lib/safe-error";

function signatureMatches(expected: string, received: string) {
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function fail(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const razorpayOrderId = body?.razorpay_order_id;
    const razorpayPaymentId = body?.razorpay_payment_id;
    const signature = body?.razorpay_signature;
    if (
      typeof razorpayOrderId !== 'string' || !razorpayOrderId ||
      typeof razorpayPaymentId !== 'string' || !razorpayPaymentId ||
      typeof signature !== 'string' || !signature
    ) {
      return fail('Missing required payment fields', 400);
    }

    const keys = razorpayKeys();
    if (!keys) return fail('Razorpay is not configured on server', 500);

    // HMAC-SHA256(order_id + "|" + payment_id, key_secret)
    const expected = crypto
      .createHmac('sha256', keys.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');
    if (!signatureMatches(expected, signature)) {
      console.warn('[Razorpay] Signature mismatch — possible tampered request');
      return fail('Payment verification failed — signature mismatch', 400);
    }

    const paid = {
      success: true,
      payment_id: razorpayPaymentId,
      order_id: razorpayOrderId,
      message: 'Payment verified and recorded',
    };

    const { order } = await orderPersistence.getOrderByRazorpayId(razorpayOrderId);
    if (!order) {
      console.error(`[Razorpay] Payment ${razorpayPaymentId} has no matching order (${razorpayOrderId})`);
      return fail(`We could not match your payment to an order. Please contact support with payment ID ${razorpayPaymentId}.`, 500);
    }
    // A repeated confirmation must not move a shipped order back to "processing".
    if (order.paymentStatus === 'completed' && order.orderStatus !== 'cancelled') return NextResponse.json(paid);

    const razorpay = razorpayClient(keys);
    const payment = await inTime(razorpay.payments.fetch(razorpayPaymentId));
    if (!paymentMatchesOrder(order, payment)) {
      console.error(`[Razorpay] Payment ${razorpayPaymentId} does not match order ${order.id}`);
      return fail(`The payment does not match this order. Please contact support with payment ID ${razorpayPaymentId}.`, 400);
    }
    const status = await inTime(completePayment(razorpay, order, payment));
    if (status !== 'paid') {
      return fail(`Payment is not complete (${status}). Please contact support with payment ID ${razorpayPaymentId}.`, 400);
    }

    return NextResponse.json(paid);
  } catch (error) {
    console.error('[Razorpay] verify-payment error:', safeError(error));
    return fail('We could not confirm your payment. If money was taken, please contact support before paying again.', 500);
  }
}
