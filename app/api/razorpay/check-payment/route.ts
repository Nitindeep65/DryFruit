import { NextRequest, NextResponse } from "next/server";
import * as orderPersistence from "@/lib/persistence/orders";
import { askOrderPayment, razorpayClient, razorpayKeys } from "@/lib/razorpay";
import { safeError } from "@/lib/safe-error";

// Checkout asks this before it lets anyone pay again, so nobody pays twice when
// the first answer got lost.

function fail(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const { orderNumber, internalOrderId } = (await request.json().catch(() => null)) ?? {};
    // The order number must match, so an order cannot be reached by guessing its id.
    const order =
      Number.isInteger(internalOrderId) && internalOrderId > 0 && internalOrderId <= 2147483647
        ? await orderPersistence.getOrderById(internalOrderId)
        : null;
    if (!order || order.orderNumber !== orderNumber) return fail("Order not found", 404);

    const keys = razorpayKeys();
    if (!keys) return fail("Razorpay is not configured on server", 500);

    return NextResponse.json({ success: true, status: await askOrderPayment(razorpayClient(keys), order) });
  } catch (error) {
    console.error("[Razorpay] check-payment error:", safeError(error));
    return fail("We could not check your payment", 502);
  }
}
