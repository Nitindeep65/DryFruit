import { NextRequest, NextResponse } from "next/server";
import * as orderPersistence from "@/lib/persistence/orders";
import { askOrderPayment, inTime, isSignedWith, normalizeEnv, noteRefund, razorpayClient, razorpayKeys } from "@/lib/razorpay";
import { safeError } from "@/lib/safe-error";

/**
 * Razorpay calls this when a payment or a refund has gone through, so an order is marked as paid even when the
 * shopper closed the page. The message only says which order to look at: what was paid is asked at Razorpay, as
 * everywhere else. It may arrive twice, late or in the wrong order. Any answer but 2xx makes Razorpay send it again.
 *
 * To switch it on, see "Payments that confirm themselves" at /admin/settings. The address does not name Razorpay,
 * because Razorpay refuses addresses that look like its own.
 */
export async function POST(request: NextRequest) {
  const secret = normalizeEnv(process.env.RAZORPAY_WEBHOOK_SECRET);
  const keys = razorpayKeys();
  if (!secret || !keys) return NextResponse.json({ success: false, error: "Not switched on" }, { status: 503 });

  // The signature is over the exact text, so it is checked before anything reads the message.
  const text = await request.text();
  if (!isSignedWith(secret, text, request.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ success: false, error: "Wrong signature" }, { status: 400 });
  }

  try {
    const { event, payload } = Object(JSON.parse(text));
    const razorpayOrderId = payload?.payment?.entity?.order_id ?? payload?.order?.entity?.id;
    const { order } = typeof razorpayOrderId === "string" ? await orderPersistence.getOrderByRazorpayId(razorpayOrderId) : { order: null };
    // For example a payment link that has nothing to do with the shop. Sending it again would not help.
    if (!order) return NextResponse.json({ success: true, status: "ignored" });

    const razorpay = razorpayClient(keys);
    if (String(event).startsWith("refund.")) await inTime(noteRefund(razorpay, order));
    // Money that is reserved but not taken goes back to the shopper after some days, so this must be tried again.
    else if ((await askOrderPayment(razorpay, order, { fresh: true })) === "processing") throw new Error("The payment is not complete yet");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Razorpay] webhook error:", safeError(error));
    return NextResponse.json({ success: false, error: "Please send it again" }, { status: 500 });
  }
}
