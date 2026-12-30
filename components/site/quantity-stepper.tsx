"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** − 1 + with 44px buttons. With `min` 0 the minus takes the last piece away. */
export function QuantityStepper({
  value, onChange, label, min = 1, className,
}: {
  value: number;
  onChange: (value: number) => void;
  /** What is being counted, for screen readers. */
  label: string;
  min?: number;
  className?: string;
}) {
  const button =
    "grid size-11 shrink-0 place-items-center text-walnut transition-colors hover:bg-walnut/5 disabled:opacity-35 focus-visible:outline-2 focus-visible:-outline-offset-2";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className={cn("inline-flex h-11 items-center overflow-hidden rounded-lg border border-walnut/25 bg-card", className)}>
      <button type="button" className={button} aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" />
      </button>
      <span className="min-w-8 flex-1 text-center text-base font-semibold tabular-nums text-walnut" aria-live="polite">{value}</span>
      <button type="button" className={button} aria-label="One more" disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}
