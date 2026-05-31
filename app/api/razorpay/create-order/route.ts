import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import * as orderPersistence from '@/lib/persistence/orders';

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: NextRequest) {
  try {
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
    const message = error instanceof Error ? error.message : 'Failed to create order';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
