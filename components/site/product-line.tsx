"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/data";
import { packSize, rupees } from "@/lib/format";
import { flyToCart } from "@/lib/fly-to-cart";
import { useCart } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { Button } from "@/components/ui/button";
import { ProductImage } from "./product-image";
import { QuantityStepper } from "./quantity-stepper";

/** A product in one line: small picture, name, a pack with its price, and a button. Without `pack` it is the smallest in stock. */
export function ProductLine({ product, pack, onLeave, onAdded }: {
  product: Product;
  pack?: ProductVariant;
  /** The link to the product was followed, for a panel that then closes. */
  onLeave?: () => void;
  onAdded?: () => void;
}) {
  const { items, addItem, updateQuantity } = useCart();
  // The saved cart is only known in the browser, so the first drawing must not show it.
  const mounted = useMounted();
  const variant = pack ?? product.variants.find(({ inStock }) => inStock) ?? product.variants[0];
  if (!variant) return null;
  const inCart = mounted
    ? items.find((item) => item.product.id === product.id && item.variant.id === variant.id && !item.subscriptionInterval)?.quantity ?? 0
    : 0;

  return (
    <div data-flies className="flex items-center gap-3">
      <Link href={`/product/${product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true" className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-sand">
        <ProductImage src={product.images[0]} alt="" category={product.category} sizes="64px" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/product/${product.slug}`} onClick={onLeave} className="block min-h-6 text-[0.9375rem] font-semibold leading-snug text-walnut underline-offset-4 hover:underline">{product.name}</Link>
        <p className="mt-0.5 text-sm tabular-nums text-muted-foreground"><span className="font-bold text-walnut">{rupees(variant.price)}</span> · {packSize(variant)}</p>
      </div>
      {inCart > 0 ? (
        <QuantityStepper value={inCart} min={0} label={product.name} onChange={(quantity) => updateQuantity(product.id, variant.id, quantity)} className="shrink-0" />
      ) : (
        <Button
          variant="quiet"
          size="icon-touch"
          disabled={!variant.inStock}
          data-count="add-to-cart"
          onClick={(event) => { flyToCart(event.currentTarget); addItem(product, variant, 1, null, false); onAdded?.(); }}
          aria-label={variant.inStock ? `Add ${product.name}, ${packSize(variant)}, to cart` : `${product.name} is sold out`}
        >
          <Plus />
        </Button>
      )}
    </div>
  );
}
