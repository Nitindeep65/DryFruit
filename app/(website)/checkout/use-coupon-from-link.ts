import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { checkCoupon } from "@/lib/check-coupon";
import { useCart } from "@/lib/store";

/**
 * The cart puts its coupon in the address of the checkout too, so that it is still there after loading the
 * page again. Each code of an address is looked up once. Until the answer is there, nobody can order at the wrong total.
 */
export function useCouponFromLink(subtotal: number) {
  const code = useSearchParams().get("coupon");
  const [answer, setAnswer] = useState<{ code: string; problem?: string } | null>(null);
  const hasGoods = subtotal > 0;
  const needed = Boolean(code) && hasGoods && answer?.code !== code;

  useEffect(() => {
    if (!needed || !code) return;
    let current = true;
    const known = useCart.getState().coupon?.code === code;
    (known ? Promise.resolve(null) : checkCoupon(code, useCart.getState().getTotalPrice())).then((found) => {
      if (!current) return;
      if (found?.coupon) useCart.getState().setCoupon(found.coupon);
      setAnswer({ code, problem: found?.error });
    });
    return () => {
      current = false;
    };
  }, [needed, code]);

  return { checking: needed, problem: answer?.problem };
}
