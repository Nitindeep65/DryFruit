import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import * as orderPersistence from '@/lib/persistence/orders';

function normalizeEnv(value?: string) {
  if (!value) return '';
  // Hosting dashboards sometimes store secrets with accidental wrapping quotes.
  return value.trim().replace(/^['"]|['"]$/g, '');
}

export async function POST(request: NextRequest) {
  try {
    const keyId = normalizeEnv(process.env.RAZORPAY_KEY_ID);
    const keySecret = normalizeEnv(process.env.RAZORPAY_KEY_SECRET);

    if (!keyId || !keySecret) {
      console.error('[Razorpay] Missing server credentials in environment');
      return NextResponse.json(
        { success: false, error: 'Razorpay is not configured on server' },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const keyMode = keyId.startsWith('rzp_live_') ? 'live' : keyId.startsWith('rzp_test_') ? 'test' : 'unknown';
    const keySuffix = keyId.length >= 4 ? keyId.slice(-4) : keyId;
    console.info(`[Razorpay] create-order key mode=${keyMode}, key suffix=${keySuffix}`);

    const body = await request.json();
    const { amount, currency = 'INR', receipt, internalOrderId } = body;

    // amount must be in paise and at least ₹1 (100 paise)
    if (!amount || typeof amount !== 'number' || amount < 100) {
      return NextResponse.json(
        { success: false, error: 'Amount must be a number ≥ 100 paise (₹1)' },
        { status: 400 }
      );
    }

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
    });

    // If we were given an internal order id, store the Razorpay order id on it for later verification
    if (internalOrderId) {
      try {
        await orderPersistence.setOrderRazorpayId(Number(internalOrderId), order.id);
      } catch (e) {
        console.warn('[Orders] could not persist razorpayOrderId to internal order', e);
      }
    }

    return NextResponse.json({
      success:   true,
      order_id:  order.id,
      amount:    order.amount,
      currency:  order.currency,
    });
  } catch (error: unknown) {
    console.error('[Razorpay] create-order error:', error);

    const maybeRzpError = error as {
      statusCode?: number;
      error?: { description?: string; code?: string };
      message?: string;
    };

    const status = typeof maybeRzpError.statusCode === 'number' ? maybeRzpError.statusCode : 500;
    const message =
      maybeRzpError.error?.description ||
      maybeRzpError.message ||
      'Failed to create order';

    if (status === 401) {
      const safeKeyId = normalizeEnv(process.env.RAZORPAY_KEY_ID);
      const safeMode = safeKeyId.startsWith('rzp_live_') ? 'live' : safeKeyId.startsWith('rzp_test_') ? 'test' : 'unknown';
      const safeSuffix = safeKeyId.length >= 4 ? safeKeyId.slice(-4) : safeKeyId;
      console.error(`[Razorpay] 401 auth failed with server key mode=${safeMode}, suffix=${safeSuffix}`);
    }

    return NextResponse.json({ success: false, error: message }, { status });
  }
}
