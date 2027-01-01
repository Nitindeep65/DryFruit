"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/data";
import { packSize, percentOff, pricePer100g, rupees } from "@/lib/format";
import { flyToCart } from "@/lib/fly-to-cart";
import { useCart } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { FestivalBadge } from "@/components/festival/festival-badge";
import { Morph } from "@/components/site/morph";
import { ProductImage } from "@/components/site/product-image";
import { QuantityStepper } from "@/components/site/quantity-stepper";
import { Button } from "@/components/ui/button";

/**
 * A product in a list: picture, name, pack, price and one button. The picture and
 * name lead to the product; the button turns into − 1 + once a pack is in the cart.
 */
export function ProductCard({ product, sizes = "(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 300px", preload, morph }: {
  product: Product;
  sizes?: string;
  preload?: boolean;
  /** The picture grows into the product page. Only for the main list of a page, see Morph. */
  morph?: boolean;
}) {
  const firstInStock = Math.max(0, product.variants.findIndex((v) => v.inStock));
  const [chosen, setChosen] = useState(firstInStock);
  const variant = product.variants[chosen] ?? product.variants[0];
  const { items, addItem, updateQuantity } = useCart();
  // The saved cart is only known in the browser, so the first drawing must not show it.
  const mounted = useMounted();
  const inCart = mounted
    ? items.find((item) => item.product.id === product.id && item.variant.id === variant.id && !item.subscriptionInterval)?.quantity ?? 0
    : 0;
  const off = percentOff(variant);
  const per100g = pricePer100g(variant);
  const href = `/product/${product.slug}`;

  const picture = (
    <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-square overflow-hidden rounded-xl bg-sand">
      <ProductImage
        src={product.images[0]}
        alt=""
        category={product.category}
        sizes={sizes}
        preload={preload}
        className="transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.06]"
      />
      {!variant.inStock ? (
        <span className="absolute left-2 top-2 rounded-md bg-card px-2 py-1 text-xs font-semibold text-walnut">Sold out</span>
      ) : off > 0 ? (
        <span className="absolute left-2 top-2 rounded-md bg-card px-2 py-1 text-xs font-semibold text-terracotta">{off}% off</span>
      ) : null}
      <FestivalBadge product={product} className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)]" />
    </Link>
  );

  return (
    <article data-flies className="group flex h-full min-w-0 flex-col">
      {morph ? <Morph slug={product.slug}>{picture}</Morph> : picture}

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="text-[0.9375rem] font-semibold leading-snug text-walnut sm:text-base">
          <Link href={href} className="line-clamp-2 min-h-7 underline-offset-4 hover:underline">{product.name}</Link>
        </h3>
        {product.origin && <p className="mb-2 mt-0.5 text-sm leading-snug text-muted-foreground">{product.origin}</p>}

        {/* From here down everything sits at the foot, so packs, prices and buttons of one row are level. */}
        {product.variants.length > 1 ? (
          <div role="group" aria-label={`Pack size of ${product.name}`} className="mt-auto flex flex-wrap gap-1.5">
            {product.variants.map((pack, index) => (
              <button
                key={pack.id}
                type="button"
                aria-pressed={index === chosen}
                onClick={() => setChosen(index)}
                className={cn(
                  "h-9 min-w-10 rounded-md border px-2 text-xs font-medium tabular-nums transition-colors",
                  index === chosen ? "border-walnut bg-walnut text-white" : "border-walnut/25 text-walnut hover:border-walnut/60"
                )}
              >
                {packSize(pack)}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-auto flex h-9 items-center text-sm text-muted-foreground">{packSize(variant)}</p>
        )}

        <div className="pt-3">
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span key={variant.id} className={cn("text-lg font-bold tabular-nums text-walnut", chosen !== firstInStock && "enter")}>{rupees(variant.price)}</span>
            {off > 0 && (
              <s className="text-sm tabular-nums text-muted-foreground"><span className="sr-only">Before </span>{rupees(variant.compareAtPrice!)}</s>
            )}
          </p>
          {per100g !== null && <p className="text-xs tabular-nums text-muted-foreground">{rupees(per100g)} per 100 g</p>}
          {inCart > 0 ? (
            <QuantityStepper
              value={inCart}
              min={0}
              label={product.name}
              onChange={(quantity) => updateQuantity(product.id, variant.id, quantity)}
              className="mt-3 w-full"
            />
          ) : (
            <Button
              variant="quiet"
              size="touch"
              className="mt-3 w-full"
              disabled={!variant.inStock}
              data-count="add-to-cart"
              onClick={(event) => { flyToCart(event.currentTarget); addItem(product, variant, 1, null, false); }}
              aria-label={variant.inStock ? `Add ${product.name}, ${packSize(variant)}, to cart` : `${product.name}, ${packSize(variant)}, is sold out`}
            >
              {variant.inStock ? <><Plus /> Add</> : "Sold out"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
