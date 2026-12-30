import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { couponsFrom, findCouponErrors, MOST_COUPONS, type Coupon } from "@/lib/coupons";
import { totalsOf } from "@/lib/persistence/counters";
import { confirmPrices, getCoupons, getMeantPrices, getRules, saveCoupons, saveRules } from "@/lib/persistence/settings";
import { refreshAllPages } from "@/lib/refresh-pages";
import { safeError } from "@/lib/safe-error";
import { findRuleErrors, rulesFrom } from "@/lib/shop-rules";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const [rules, coupons, used, meantPrices] = await Promise.all([getRules(), getCoupons(), totalsOf("coupon"), getMeantPrices()]);
    return NextResponse.json({ success: true, rules, coupons, used, meantPrices });
  } catch (error) {
    console.error("Error reading the settings:", safeError(error));
    return NextResponse.json({ success: false, error: "The settings could not be read. Please try again." }, { status: 500 });
  }
}

const refused = (error: string) => NextResponse.json({ success: false, error }, { status: 400 });

/** Takes one of `{ rules }`, `{ coupons }` (the whole list) and `{ meantPrices: { [stock code]: rupees } }`. Refuses what is wrong instead of putting it right silently. */
export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { rules, coupons, meantPrices } = Object(await request.json().catch(() => null));
  try {
    if (rules) {
      const [error] = Object.values(findRuleErrors(Object(rules)));
      if (error) return refused(error);
      await saveRules(rules);
      refreshAllPages();
      return NextResponse.json({ success: true, rules: rulesFrom(rules) });
    }
    if (Array.isArray(coupons)) {
      if (coupons.length > MOST_COUPONS) return refused(`The shop can keep ${MOST_COUPONS} codes. Delete old ones first.`);
      const codes = coupons.map((coupon) => Object(coupon).code);
      for (const [index, coupon] of coupons.entries()) {
        const [error] = Object.values(findCouponErrors(Object(coupon) as Coupon, codes.slice(0, index)));
        if (error) return refused(error);
      }
      await saveCoupons(coupons);
      return NextResponse.json({ success: true, coupons: couponsFrom(coupons) });
    }
    const prices = Object.entries(Object(meantPrices));
    if (prices.length > 0 && prices.length <= 50 && prices.every(([sku, price]) => sku.length <= 100 && typeof price === "number" && price > 0)) {
      await confirmPrices(meantPrices);
      return NextResponse.json({ success: true });
    }
    return refused("Nothing to save.");
  } catch (error) {
    console.error("Error saving the settings:", safeError(error));
    return NextResponse.json({ success: false, error: "This could not be saved. The shop works as before." }, { status: 500 });
  }
}
