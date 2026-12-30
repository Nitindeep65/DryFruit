"use client";

import { useId, useRef, useState } from "react";
import { Check, Loader2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkCoupon } from "@/lib/check-coupon";
import type { AppliedCoupon } from "@/lib/coupons";

/** A quiet link that opens a field for a code. The cart and the checkout use it. */
export function CouponField({ coupon, problem, subtotal, onApply, onRemove }: {
  /** The coupon that is taken off the price now. */
  coupon: AppliedCoupon | null;
  /** Why a coupon that came along was not taken. */
  problem?: string;
  subtotal: number;
  onApply: (coupon: AppliedCoupon) => void;
  onRemove: () => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  // The button that was pressed disappears, so the focus goes to what took its place.
  const box = useRef<HTMLDivElement>(null);

  const apply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (checking) return;
    setError("");
    setChecking(true);
    const found = await checkCoupon(code, subtotal);
    setChecking(false);
    if (!found.coupon) return setError(found.error);
    onApply(found.coupon);
    setOpen(false);
    setCode("");
    setError("");
    box.current?.focus();
  };

  return (
    <div ref={box} role="group" aria-label="Coupon" tabIndex={-1} className="rounded-lg outline-none">
      {coupon ? (
        <div className="flex min-h-11 items-center gap-2 py-1.5">
          <Check className="size-4 shrink-0 text-sage" aria-hidden="true" />
          <div className="min-w-0 flex-1 text-sm" role="status">
            <p className="font-semibold text-sage">{coupon.code} Applied!</p>
            <p className="text-muted-foreground">{coupon.label}</p>
          </div>
          <button
            type="button"
            onClick={() => { onRemove(); box.current?.focus(); }}
            className="h-11 shrink-0 rounded-lg px-2 text-sm font-semibold text-terracotta underline underline-offset-4"
          >
            Remove<span className="sr-only"> coupon</span>
          </button>
        </div>
      ) : !open ? (
        <>
          <button type="button" onClick={() => setOpen(true)} className="flex h-11 items-center gap-2 rounded-lg text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
            <Tag className="size-4" aria-hidden="true" /> Have a coupon code?
          </button>
          {problem && <p role="alert" className="pb-2 text-sm text-destructive">{problem}</p>}
        </>
      ) : (
        <form onSubmit={apply} className="py-1.5">
          <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-walnut">Coupon code</label>
          <div className="flex gap-2">
            <Input
              id={id}
              value={code}
              onChange={(event) => { setCode(event.target.value.toUpperCase()); setError(""); }}
              placeholder="Enter coupon code"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="go"
              autoFocus
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              className="h-11 flex-1 border-walnut/50 bg-card px-3 text-base md:text-base"
            />
            <Button type="submit" variant="quiet" size="touch" aria-busy={checking}>{checking && <Loader2 className="animate-spin" />}Apply</Button>
          </div>
          {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-destructive">{error}</p>}
        </form>
      )}
    </div>
  );
}
