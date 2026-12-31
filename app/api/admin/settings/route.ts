import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { findCouponErrors, MOST_COUPONS, type Coupon } from "@/lib/coupons";
import { findFrontErrors } from "@/lib/front-words";
import { totalsOf } from "@/lib/persistence/counters";
import { currentFestival } from "@/lib/persistence/festivals";
import { confirmPrices, getCoupons, getFront, getGoogleCode, getMeantPrices, getRules, saveCoupons, saveFront, saveGoogleCode, saveRules } from "@/lib/persistence/settings";
import { refreshAllPages } from "@/lib/refresh-pages";
import { safeError } from "@/lib/safe-error";
import { googleCodeFrom } from "@/lib/search-code";
import { findRuleErrors, rulesFrom } from "@/lib/shop-rules";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const [rules, coupons, used, meantPrices, googleCode, front, festival] = await Promise.all([getRules(), getCoupons(), totalsOf("coupon"), getMeantPrices(), getGoogleCode(), getFront(), currentFestival()]);
    return NextResponse.json({ success: true, rules, coupons, used, meantPrices, googleCode, front, festivalNow: festival?.name ?? null });
  } catch (error) {
    console.error("Error reading the settings:", safeError(error));
    return NextResponse.json({ success: false, error: "The settings could not be read. Please try again." }, { status: 500 });
  }
}

const refused = (error: string) => NextResponse.json({ success: false, error }, { status: 400 });

/**
 * Takes one of
 *   `{ rules }`: only the rules that change
 *   `{ coupon: { code, change } }`: code null makes a new one, change null deletes it, otherwise only the parts that change
 *   `{ meantPrices: { [stock code]: rupees } }`
 *   `{ front }`: only the words of the front page that change, or null for the first ones
 *   `{ googleCode }`: the code or the whole line from Google Search Console
 * and puts it together with what is saved now, so that a page that was opened long ago cannot bring old values back.
 * Refuses what is wrong instead of putting it right silently.
 */
export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { rules: changedRules, coupon, meantPrices, googleCode, front: changedFront } = Object(await request.json().catch(() => null));
  try {
    if (changedRules) {
      const rules = { ...(await getRules()), ...Object(changedRules) };
      const [error] = Object.values(findRuleErrors(rules));
      if (error) return refused(error);
      await saveRules(rules);
      refreshAllPages();
      return NextResponse.json({ success: true, rules: rulesFrom(rules) });
    }
    if (coupon) {
      const { code, change } = Object(coupon) as { code?: unknown; change?: Partial<Coupon> | null };
      const coupons = await getCoupons();
      const old = coupons.find((each) => each.code === code);
      if (code !== null && !old) return refused("This code is not there any more. Load the page again.");
      const others = coupons.filter((each) => each !== old);
      if (change === null) {
        await saveCoupons(others);
      } else {
        if (!old && coupons.length >= MOST_COUPONS) return refused(`The shop can keep ${MOST_COUPONS} codes. Delete old ones first.`);
        const next = { ...old, ...Object(change) } as Coupon;
        const [error] = Object.values(findCouponErrors(next, others.map((each) => each.code)));
        if (error) return refused(error);
        await saveCoupons(old ? coupons.map((each) => (each === old ? next : each)) : [next, ...coupons]);
      }
      return NextResponse.json({ success: true, coupons: await getCoupons() });
    }
    if (changedFront !== undefined) {
      const front = changedFront === null ? null : { ...(await getFront()), ...Object(changedFront) };
      const [error] = Object.values(front ? findFrontErrors(front) : {});
      if (error) return refused(error);
      await saveFront(front);
      refreshAllPages();
      return NextResponse.json({ success: true, front: await getFront() });
    }
    if (googleCode !== undefined) {
      const code = googleCodeFrom(googleCode);
      if (!code) return refused("This is not the line from Google.");
      await saveGoogleCode(code);
      refreshAllPages();
      return NextResponse.json({ success: true, googleCode: code });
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
