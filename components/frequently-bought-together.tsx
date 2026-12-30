"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { packSize, rupees } from "@/lib/format";
import { toCartItem, type RecommendedProduct } from "@/lib/recommendations";
import { useCart } from "@/lib/store";
import { ProductImage } from "@/components/site/product-image";
import { Section, SectionHeading } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

/**
 * Up to three products to tick and add in one go, without those the page shows already.
 * They were ordered with this one or were paired by hand, so the title says only what fits both.
 */
export function FrequentlyBoughtTogether({ currentProductSlug, shown }: { currentProductSlug: string; shown: string[] }) {
  const [items, setItems] = useState<ReturnType<typeof toCartItem>[]>([]);
  const [ticked, setTicked] = useState<string[]>([]);
  const addItem = useCart((state) => state.addItem);

  useEffect(() => {
    fetch(`/api/recommendations?type=frequently_bought_together&productSlug=${encodeURIComponent(currentProductSlug)}&limit=3`)
      .then((response) => (response.ok ? response.json() : { recommendations: [] }))
      .then(({ recommendations }: { recommendations: RecommendedProduct[] }) => setItems(recommendations.map(toCartItem)))
      .catch((error) => console.error("Error fetching recommendations:", error));
  }, [currentProductSlug]);

  const offered = items.filter(({ product }) => !shown.includes(product.slug));
  if (offered.length === 0) return null;

  const chosen = offered.filter(({ product }) => ticked.includes(product.id));
  const total = chosen.reduce((sum, { variant }) => sum + variant.price, 0);
  const pieces = `${chosen.length} ${chosen.length === 1 ? "item" : "items"}`;

  const addChosen = () => {
    chosen.forEach(({ product, variant }) => addItem(product, variant));
    toast.success(`Added ${pieces} to cart`);
    setTicked([]);
  };

  return (
    <Section className="border-t border-border" aria-labelledby="together">
      <SectionHeading id="together" title="Goes well with this" text="Tick what you want to add." />
      <ul className="grid gap-3 md:grid-cols-3">
        {offered.map(({ product, variant }) => (
          <li key={product.id} className="flex min-w-0 items-center rounded-xl border border-border bg-card pr-3 has-checked:border-walnut">
            <label className="grid min-h-22 w-12 shrink-0 cursor-pointer place-items-center self-stretch">
              <Checkbox
                aria-label={`${product.name}, ${packSize(variant)}, ${rupees(variant.price)}`}
                checked={ticked.includes(product.id)}
                onChange={() => setTicked((now) => (now.includes(product.id) ? now.filter((id) => id !== product.id) : [...now, product.id]))}
              />
            </label>
            <Link href={`/product/${product.slug}`} className="group flex min-w-0 flex-1 items-center gap-3 py-3">
              <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                <ProductImage src={product.images[0]} alt="" category={product.category} sizes="64px" />
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 text-[0.9375rem] font-semibold leading-snug text-walnut underline-offset-4 group-hover:underline">{product.name}</span>
                <span className="block text-sm tabular-nums text-muted-foreground">
                  {packSize(variant)} · <span className="font-semibold text-walnut">{rupees(variant.price)}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Button variant="quiet" size="xl" className="mt-5 w-full tabular-nums sm:w-auto" disabled={chosen.length === 0} data-count="add-to-cart" onClick={addChosen}>
        {chosen.length > 0 ? `Add ${pieces} · ${rupees(total)}` : "Add to cart"}
      </Button>
    </Section>
  );
}
