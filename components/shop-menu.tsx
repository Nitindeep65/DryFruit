"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { Product } from "@/lib/data";
import { rupees } from "@/lib/format";
import type { ShopGroup } from "@/lib/groups-on-sale";
import { namesOfKinds } from "@/lib/same-product";
import { useShopProducts } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/site/product-image";
import { Container } from "@/components/site/section";

/** Of the packs that can be bought. */
function lowestPrice({ variants }: Product) {
  const prices = variants.filter(({ inStock }) => inStock).map(({ price }) => price);
  return prices.length > 0 ? `from ${rupees(Math.min(...prices))}` : "Sold out";
}

/**
 * "Shop" in the menu of wide screens. The word leads to the shop. A mouse over it, or the arrow beside
 * it, opens a panel with the groups and the products under the whole header.
 */
export function ShopMenu({ groups, className }: { groups: ShopGroup[]; className: string }) {
  const [open, setOpen] = useState(false);
  // The pictures are fetched when the panel is wanted for the first time.
  const [wanted, setWanted] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const products = useShopProducts();

  const pathname = usePathname();
  const [here, setHere] = useState(pathname);
  if (here !== pathname) {
    setHere(pathname);
    setOpen(false);
  }

  const show = (next: boolean, after = 0) => {
    clearTimeout(wait.current);
    if (next) setWanted(true);
    if (after) wait.current = setTimeout(() => setOpen(next), after);
    else setOpen(next);
  };
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      if (box.current?.contains(document.activeElement)) button.current?.focus();
    };
    // A finger has no pointer that leaves, so a tap beside the panel closes it.
    const outside = (event: PointerEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  const shown = products.filter(({ category }) => category !== "gift-boxes").sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller)).slice(0, 4);
  const close = () => show(false);

  return (
    <div
      ref={box}
      onPointerEnter={(event) => event.pointerType === "mouse" && show(true, 90)}
      onPointerLeave={(event) => event.pointerType === "mouse" && show(false, 180)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) show(false); }}
      className="flex items-center"
    >
      <Link href="/shop" onClick={close} aria-current={pathname === "/shop" ? "page" : undefined} className={cn(className, "pr-1 xl:pr-1")}>Shop</Link>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="shop-menu"
        aria-label="What is in the shop"
        // A mouse has opened the panel by being here, so its press must not close it again.
        onClick={(event) => show((event.nativeEvent as PointerEvent).pointerType === "mouse" || !open)}
        className="grid h-11 w-8 cursor-pointer place-items-center rounded-lg text-earth hover:bg-walnut/5"
      >
        <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} />
      </button>

      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-full -z-10 h-dvh bg-walnut/35 transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} />
      <div
        id="shop-menu"
        inert={!open}
        tabIndex={-1} // a press on an empty spot stays inside
        className={cn(
          "absolute outline-none inset-x-0 top-full border-b border-border bg-background transition-[clip-path,visibility] duration-250 ease-out",
          open ? "visible [clip-path:inset(0)]" : "invisible [clip-path:inset(0_0_100%)]"
        )}
      >
        {wanted && (
          <Container className="grid grid-cols-[minmax(0,17rem)_minmax(0,1fr)] gap-x-10 py-8 xl:gap-x-16">
            <ul className="space-y-1">
              {groups.map((group) => (
                <li key={group.category}>
                  <Link href={`/shop?category=${group.category}`} onClick={close} className="group flex items-center gap-4 rounded-xl p-2 hover:bg-sand">
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-sand"><Image src={group.picture} alt="" fill sizes="64px" className="object-cover transition-transform duration-300 group-hover:scale-110" /></span>
                    <span className="min-w-0">
                      <span className="block font-heading text-xl leading-tight text-walnut">{group.label}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{namesOfKinds(products.filter(({ category }) => category === group.category))}</span>
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/shop" onClick={close} className="group ml-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
                  Everything in the shop <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            </ul>
            <ul className="grid grid-cols-4 gap-5">
              {shown.map((product) => (
                <li key={product.id}>
                  <Link href={`/product/${product.slug}`} onClick={close} className="group block">
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-sand"><ProductImage src={product.images[0]} alt="" category={product.category} sizes="240px" className="transition-transform duration-300 group-hover:scale-105" /></span>
                    <span className="mt-2.5 block text-[0.9375rem] font-semibold leading-snug text-walnut underline-offset-4 group-hover:underline">{product.name}</span>
                    <span className="mt-0.5 block text-sm tabular-nums text-muted-foreground">{lowestPrice(product)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        )}
      </div>
    </div>
  );
}
