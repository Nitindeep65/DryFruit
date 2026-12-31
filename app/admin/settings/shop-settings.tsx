"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Coupon } from "@/lib/coupons";
import type { ShopRules } from "@/lib/shop-rules";
import { askAdmin } from "../admin-fetch";
import { Loading, Problem } from "../parts";
import { useFresh } from "../use-fresh";
import { useKept } from "../use-kept";
import { CouponList } from "./coupon-list";
import { RulesForm } from "./rules-form";
import { SearchPanel } from "./search-panel";

type Saved = { rules: ShopRules; coupons: Coupon[]; used: Record<string, number>; googleCode: string | null };

/** Everything the owner can change about how the shop sells and is found. */
export function ShopSettings() {
  const [saved, setSaved] = useKept<Saved>("settings");
  const [problem, setProblem] = useState("");

  /** Goes up with each save, so that an answer from before it is not shown as the newest. */
  const saves = useRef(0);

  const load = useCallback((quiet = false) => {
    const before = saves.current;
    askAdmin<Saved>("/api/admin/settings").then(
      (answer) => {
        if (before !== saves.current) return;
        setSaved(answer);
        setProblem("");
      },
      (error: Error) => { if (!quiet) setProblem(error.message); }
    );
  }, [setSaved]);
  // Another device may have changed something.
  useFresh(useCallback(() => load(true), [load]));
  useEffect(() => {
    const timer = setTimeout(() => load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  const take = (part: Partial<Saved>) => {
    saves.current += 1;
    setSaved((now) => now && { ...now, ...part });
  };

  if (problem) return <Problem text={problem} onRetry={() => load()} />;
  if (!saved) return <Loading what="the settings" />;
  return (
    <>
      <RulesForm saved={saved.rules} onSaved={(rules) => take({ rules })} />
      <CouponList coupons={saved.coupons} used={saved.used} onSaved={(coupons) => take({ coupons })} />
      <SearchPanel code={saved.googleCode} onSaved={(googleCode) => take({ googleCode })} />
    </>
  );
}
