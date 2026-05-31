import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import * as orderPersistence from '@/lib/persistence/orders';

function normalizeEnv(value?: string) {
  if (!value) return '';
  // Hosting dashboards sometimes store secrets with accidental wrapping quotes.
  return value.trim().replace(/^['"]|['"]$/g, '');
}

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
          diagnostics: { serverMode, serverSuffix },
        },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    console.info(`[Razorpay] create-order key mode=${serverMode}, key suffix=${serverSuffix}`);

    const body = await request.json();
    const { amount, currency = 'INR', receipt, internalOrderId, clientKeyId } = body;

    const normalizedClientKeyId = normalizeEnv(typeof clientKeyId === 'string' ? clientKeyId : '');
    if (normalizedClientKeyId && normalizedClientKeyId !== keyId) {
      const clientMode = keyMode(normalizedClientKeyId);
      const clientSuffix = keySuffix(normalizedClientKeyId);
      console.error(`[Razorpay] client/server key mismatch: client mode=${clientMode}, suffix=${clientSuffix}; server mode=${serverMode}, suffix=${serverSuffix}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Payment configuration mismatch. Please redeploy after updating Razorpay environment variables.',
          diagnostics: { clientMode, clientSuffix, serverMode, serverSuffix },
        },
        { status: 500 }
      );
    }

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
      const safeMode = keyMode(safeKeyId);
      const safeSuffix = keySuffix(safeKeyId);
      console.error(`[Razorpay] 401 auth failed with server key mode=${safeMode}, suffix=${safeSuffix}`);
      return NextResponse.json(
        {
          success: false,
          error: message,
          diagnostics: {
            serverMode: safeMode,
            serverSuffix: safeSuffix,
            deployRef: process.env.VERCEL_GIT_COMMIT_SHA || process.env.COMMIT_REF || 'unknown',
          },
        },
        { status }
      );
    }

    return NextResponse.json({ success: false, error: message }, { status });
  }
}
