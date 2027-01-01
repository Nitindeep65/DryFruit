"use client";

import type { Product } from "@/lib/data";
import { isSameKind } from "@/lib/same-product";
import { cn } from "@/lib/utils";
import { useFestival } from "./use-festival";

/** "For New Year", on the two products that the running festival is about. */
export function FestivalBadge({ product, className }: { product: Product; className?: string }) {
  const festival = useFestival();
  if (!festival || product.category === "gift-boxes" || !festival.slugs.some((slug) => isSameKind(product.slug, slug))) return null;
  return (
    <span className={cn("flex w-fit max-w-full items-center gap-1 rounded-md bg-card py-0.5 pl-1 pr-2 text-xs font-semibold text-walnut", className)}>
      <span aria-hidden="true" className="festival-mark size-6 shrink-0" /><span className="truncate">{festival.badge}</span>
    </span>
  );
}
