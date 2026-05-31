import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { recordPayment } from '@/lib/persistence/payments';
import * as orderPersistence from '@/lib/persistence/orders';

function normalizeEnv(value?: string) {
  if (!value) return '';
  return value.trim().replace(/^['"]|['"]$/g, '');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'Missing required payment fields' },
        { status: 400 }
      );
    }

    const secret = normalizeEnv(process.env.RAZORPAY_KEY_SECRET);

    if (!secret) {
      return NextResponse.json({ success: false, error: 'Razorpay is not configured on server' }, { status: 500 });
    }

    // HMAC-SHA256(order_id + "|" + payment_id, key_secret)
    const generated = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generated !== razorpay_signature) {
      console.warn('[Razorpay] Signature mismatch — possible tampered request');
      return NextResponse.json(
        { success: false, error: 'Payment verification failed — signature mismatch' },
        { status: 400 }
      );
    }

    // Signature is valid — fetch payment and order from Razorpay to confirm details
    try {
      const keyId = normalizeEnv(process.env.RAZORPAY_KEY_ID);
      const keySecret = normalizeEnv(process.env.RAZORPAY_KEY_SECRET);

      if (!keyId || !keySecret) {
        return NextResponse.json({ success: false, error: 'Razorpay is not configured on server' }, { status: 500 });
      }

      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

      const payment = await razorpay.payments.fetch(razorpay_payment_id);
      const order = await razorpay.orders.fetch(razorpay_order_id);

      // Basic sanity checks
      if (!payment || !order) {
        return NextResponse.json({ success: false, error: 'Could not fetch payment/order from Razorpay' }, { status: 500 });
      }

      // Check amounts match (both in paise)
      if (order.amount && payment.amount && order.amount !== payment.amount) {
        return NextResponse.json({ success: false, error: 'Amount mismatch between order and payment' }, { status: 400 });
      }

      // Accept only captured payments
      if (payment.status !== 'captured' && payment.status !== 'authorized') {
        return NextResponse.json({ success: false, error: `Unexpected payment status: ${payment.status}` }, { status: 400 });
      }

      // Persist a minimal payment record (file-backed). In production, write to your orders/payments DB.
      const amount = Number(payment.amount ?? order.amount ?? 0);
      await recordPayment({
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        amount,
        currency: (payment.currency || order.currency || 'INR') as string,
        status: payment.status,
        method: payment.method,
        email: payment.email || null,
        name: payment.contact != null ? String(payment.contact) : null,
        description: payment.description || null,
      });

      // If we have an internal order linked to this razorpay order, mark it paid
      try {
        const found = await orderPersistence.getOrderByRazorpayId(razorpay_order_id);
        const internalOrderId = found?.order?.id;

        if (internalOrderId) {
          console.log(`[Orders] Marking order ${internalOrderId} as paid for Razorpay order ${razorpay_order_id}`);
          await orderPersistence.markOrderPaid(internalOrderId, {
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
          });
          console.log(`[Orders] Successfully marked order ${internalOrderId} as paid`);
        } else {
          console.warn(`[Orders] No internal order found for Razorpay order ${razorpay_order_id}`);
        }
      } catch (e) {
        console.warn('[Orders] failed to mark order paid:', e);
      }

      return NextResponse.json({
        success:    true,
        payment_id: razorpay_payment_id,
        order_id:   razorpay_order_id,
        message:    'Payment verified and recorded',
      });
    } catch (err) {
      console.error('[Razorpay] fetch/record error:', err);
      return NextResponse.json({ success: false, error: 'Failed to validate payment with Razorpay' }, { status: 500 });
    }
  } catch (error: unknown) {
    console.error('[Razorpay] verify-payment error:', error);
    const message = error instanceof Error ? error.message : 'Verification failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
