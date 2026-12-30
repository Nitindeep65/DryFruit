"use client";

import { useRef } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rupees } from "@/lib/format";
import { useBarHeight } from "@/lib/use-bar-height";

/**
 * The last button of the shop. On phones and tablets it stays at the foot of the screen, so the
 * total and the next step are always in sight. On a wide or a very low screen it stands in the page.
 */
export function PayBar({ form, total, cash, busy, error }: {
  /** The id of the form that it sends. */
  form: string;
  total: number; cash: boolean; busy: boolean; error: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  useBarHeight(row, true);
  return (
    <div
      data-bar
      className="mt-6 footbar:fixed footbar:inset-x-0 footbar:bottom-0 footbar:z-30 footbar:mt-0 footbar:border-t footbar:border-border footbar:bg-background footbar:pb-[env(safe-area-inset-bottom)]"
    >
      <div ref={row} className="mx-auto max-w-xl max-lg:px-4 max-lg:py-2.5 sm:max-lg:px-6 lg:max-w-none">
        {error && <p role="alert" className="mb-2.5 rounded-lg border border-destructive/40 bg-card px-3.5 py-2.5 text-base leading-snug text-destructive lg:mb-4 lg:p-4">{error}</p>}
        <Button type="submit" data-count="pay" form={form} variant="cta" size="xl" disabled={busy} className="h-13 w-full text-lg tabular-nums">
          {busy ? <><Loader2 className="animate-spin" /> Processing…</> : cash ? `Place COD order · ${rupees(total)}` : `Pay ${rupees(total)}`}
        </Button>
      </div>
    </div>
  );
}
