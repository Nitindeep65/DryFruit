"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/data";
import { packSize, percentOff, pricePer100g, rupees } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import { enquiryLink } from "@/lib/shop-facts";
import { useCart } from "@/lib/store";
import { useTracking } from "@/lib/use-tracking";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "@/components/site/quantity-stepper";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

/** Price, pack, quantity and the main button, with a bar on phones once that button has scrolled away. */
export function BuyBox({ product }: { product: Product }) {
  const addItem = useCart((state) => state.addItem);
  const { trackView, trackAddToCart } = useTracking();
  const [chosen, setChosen] = useState((product.variants.find((pack) => pack.inStock) ?? product.variants[0]).id);
  const pack = product.variants.find(({ id }) => id === chosen) ?? product.variants[0];
  const [quantity, setQuantity] = useState(1);
  const [interval, setInterval] = useState<"monthly" | null>(null);
  const [added, setAdded] = useState(false);
  const mainButton = useRef<HTMLDivElement>(null);

  useEffect(() => {
    trackView(product.slug, { category: product.category, name: product.name, price: product.variants[0]?.price });
  }, [product, trackView]);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  const price = unitPrice(pack.price, interval);
  const before = interval ? pack.price : pack.compareAtPrice;
  const off = percentOff({ price, compareAtPrice: before });
  const per100g = pricePer100g({ ...pack, price });
  // Honey and resin are not eaten by the handful.
  const handfuls = product.category !== "mixes" && pack.weightUnit === "g" ? Math.round(pack.weight / 30) : null;

  const add = () => {
    if (added) return; // a second press while the cart is still opening
    addItem(product, pack, quantity, interval);
    trackAddToCart(product.slug, pack.id, quantity, {
      category: product.category,
      name: product.name,
      price,
      variant: `${pack.weight}${pack.weightUnit}`,
      subscriptionInterval: interval || "once",
    });
    setAdded(true);
  };

  return (
    <>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="text-3xl font-bold tabular-nums text-walnut">{rupees(price)}</span>
            {off > 0 && (
              <>
                <s className="text-lg tabular-nums text-muted-foreground"><span className="sr-only">Before </span>{rupees(before!)}</s>
                <span className="text-sm font-semibold text-terracotta">{off}% off</span>
              </>
            )}
          </p>
          <p className="text-sm tabular-nums text-muted-foreground">
            {packSize(pack)}{per100g !== null && ` · ${rupees(per100g)} per 100\u00a0g`}{handfuls && ` · about ${handfuls} handfuls`}
          </p>
        </div>
        {pack.inStock ? (
          <p className="flex items-center gap-1 text-sm font-medium text-sage"><Check className="size-4" aria-hidden="true" /> In stock</p>
        ) : (
          <p className="text-sm font-semibold text-destructive">Sold out</p>
        )}
      </div>

      {product.variants.length > 1 && <PackChoice packs={product.variants} chosen={pack.id} onChoose={setChosen} />}
      {pack.inStock && <SubscribeOption price={pack.price} on={!!interval} onChange={(on) => setInterval(on ? "monthly" : null)} />}

      {pack.inStock ? (
        <div ref={mainButton} className="mt-3 flex flex-wrap gap-3">
          <QuantityStepper value={quantity} onChange={setQuantity} label={product.name} className="h-12" />
          <Button variant="cta" size="xl" className="min-w-52 flex-1 px-4 tabular-nums" onClick={add}>
            {added ? <><Check /> Added to cart</> : `Add to cart · ${rupees(price * quantity)}`}
          </Button>
        </div>
      ) : (
        <div className="mt-4">
          <Button variant="cta" size="xl" className="w-full" disabled>Sold out</Button>
          <a
            href={enquiryLink(`When is ${product.name} back?`, `Hello, please tell me when ${product.name} (${packSize(pack)}) can be ordered again.`)}
            className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-terracotta underline underline-offset-4"
          >
            Ask us when it is back
          </a>
        </div>
      )}

      {pack.inStock && (
        <BuyBar mainButton={mainButton}>
          <p className="min-w-0 flex-1">
            <span className="block truncate text-sm text-muted-foreground">
              {packSize(pack)}{quantity > 1 && ` × ${quantity}`}{interval && ", monthly"}
            </span>
            <span className="block text-lg font-bold leading-tight tabular-nums text-walnut">{rupees(price * quantity)}</span>
          </p>
          <Button variant="cta" size="xl" className="px-5" onClick={add}>
            {added ? <><Check /> Added</> : <><ShoppingBag /> Add to cart</>}
          </Button>
        </BuyBar>
      )}
    </>
  );
}

/** Radio buttons drawn as tiles, so packs can be compared by price per 100 g. */
function PackChoice({ packs, chosen, onChoose }: { packs: ProductVariant[]; chosen: string; onChoose: (id: string) => void }) {
  const anyInStock = packs.some((pack) => pack.inStock);
  return (
    <fieldset className="mt-5">
      <legend className="pb-2 text-sm font-semibold text-walnut">Pack size</legend>
      <div className={cn("grid gap-2", packs.length === 2 || packs.length === 4 ? "grid-cols-2" : "grid-cols-3")}>
        {packs.map((pack) => {
          const per100g = pricePer100g(pack);
          return (
            <label
              key={pack.id}
              className="relative flex min-h-19 min-w-0 cursor-pointer flex-col rounded-lg border border-walnut/25 bg-card px-2.5 py-2 transition-colors hover:border-walnut/60 has-checked:border-walnut has-checked:bg-sand has-checked:ring-1 has-checked:ring-walnut has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:bg-transparent has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="pack"
                value={pack.id}
                checked={pack.id === chosen}
                disabled={anyInStock && !pack.inStock}
                onChange={() => onChoose(pack.id)}
                className="peer absolute inset-0 size-full cursor-[inherit] opacity-0"
              />
              <Check className="absolute right-2 top-2.5 hidden size-4 text-walnut peer-checked:block" strokeWidth={2.5} aria-hidden="true" />
              <span className="pr-5 text-sm font-semibold text-walnut">{packSize(pack)}</span>
              <span className={cn("text-base font-bold tabular-nums", pack.inStock ? "text-walnut" : "text-muted-foreground")}>{rupees(pack.price)}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {!pack.inStock ? "Sold out" : per100g !== null && `${rupees(per100g)} per 100\u00a0g`}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Monthly delivery at a lower price. To drop it, take this part and `interval` out of BuyBox. */
function SubscribeOption({ price, on, onChange }: { price: number; on: boolean; onChange: (on: boolean) => void }) {
  const monthly = unitPrice(price, "monthly");
  return (
    <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-muted-foreground">
      <Checkbox checked={on} onChange={(event) => onChange(event.target.checked)} />
      <span>
        <span className="font-semibold text-walnut">Subscribe &amp; Save {percentOff({ price: monthly, compareAtPrice: price })}%:</span>{" "}
        monthly, <span className="tabular-nums">{rupees(monthly)}</span> a pack
      </span>
    </label>
  );
}

const HEADER = "-72px";

function BuyBar({ mainButton, children }: { mainButton: React.RefObject<HTMLElement | null>; children: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mainButton.current) return;
    // The area watched reaches far below the screen, so "outside" can only mean scrolled away above.
    const observer = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting), { rootMargin: `${HEADER} 0px 100000px 0px` });
    observer.observe(mainButton.current);
    return () => observer.disconnect();
  }, [mainButton]);

  // The cookie notice, messages and footer keep clear of the bar by this height. It is 0 on wide and very low screens, where the bar is hidden.
  useEffect(() => {
    if (!shown || !row.current) return;
    const page = document.documentElement.style;
    const observer = new ResizeObserver(() => page.setProperty("--buy-bar", `${row.current?.offsetHeight ?? 0}px`));
    observer.observe(row.current);
    return () => {
      observer.disconnect();
      page.setProperty("--buy-bar", "0px");
    };
  }, [shown]);

  if (!shown) return null;
  return (
    <section
      aria-label="Add to cart"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] duration-200 animate-in slide-in-from-bottom-4 fade-in lg:hidden print:hidden [@media(max-height:30rem)]:hidden"
    >
      <div ref={row} className="mx-auto flex max-w-2xl items-center gap-4 px-4 py-2.5">{children}</div>
    </section>
  );
}
