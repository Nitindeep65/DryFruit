"use client";

import { useCallback, useEffect, useState } from "react";
import type { Coupon } from "@/lib/coupons";
import type { ShopRules } from "@/lib/shop-rules";
import { askAdmin } from "../admin-fetch";
import { Problem } from "../parts";
import { CouponList } from "./coupon-list";
import { RulesForm } from "./rules-form";

type Saved = { rules: ShopRules; coupons: Coupon[]; used: Record<string, number> };

/** Everything the owner can change about how the shop sells. */
export function ShopSettings() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [problem, setProblem] = useState("");

  const load = useCallback(() => {
    setProblem("");
    askAdmin<Saved>("/api/admin/settings").then(setSaved, (error: Error) => setProblem(error.message));
  }, []);
  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  if (problem) return <Problem text={problem} onRetry={load} />;
  if (!saved) return <p role="status" className="py-10 text-center text-base text-muted-foreground">Loading the settings…</p>;
  return (
    <>
      <RulesForm saved={saved.rules} onSaved={(rules) => setSaved({ ...saved, rules })} />
      <CouponList coupons={saved.coupons} used={saved.used} onSaved={(coupons) => setSaved({ ...saved, coupons })} />
    </>
  );
}
