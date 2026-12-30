import { NextRequest, NextResponse } from "next/server";
import { applied, findCoupon } from "@/lib/coupons";
import { todayInIndia } from "@/lib/festivals";
import { getCoupons } from "@/lib/persistence/settings";
import { isTooMany } from "@/lib/rate-limit";
import { safeError } from "@/lib/safe-error";

/**
 * Tells a shopper whether the code they wrote counts. The codes are not sent to the browser as a list, and
 * the limit keeps a script from finding them out. The order is checked again when it is placed.
 */
export async function POST(request: NextRequest) {
  if (isTooMany("coupon", request.headers, 20)) {
    return NextResponse.json({ success: false, error: "Too many tries. Please wait a minute." }, { status: 429 });
  }
  const { code, subtotal } = Object(await request.json().catch(() => null));
  if (typeof code !== "string" || code.length > 50 || typeof subtotal !== "number" || !(subtotal >= 0)) {
    return NextResponse.json({ success: false, error: "Invalid coupon code" }, { status: 400 });
  }
  try {
    const { coupon, error } = findCoupon(code, subtotal, await getCoupons(), todayInIndia());
    return coupon ? NextResponse.json({ success: true, coupon: applied(coupon) }) : NextResponse.json({ success: false, error });
  } catch (error) {
    console.error("Error checking a coupon:", safeError(error));
    return NextResponse.json({ success: false, error: "The code could not be checked. Please try again." }, { status: 500 });
  }
}
