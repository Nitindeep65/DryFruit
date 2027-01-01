"use client";

import Image from "next/image";
import { X } from "lucide-react";
import type { Product } from "@/lib/data";
import { SHOP_GROUPS } from "@/lib/shop-facts";
import { useShopProducts } from "@/lib/store";
import { cn } from "@/lib/utils";
import { FestivalPicture } from "@/components/festival/festival-picture";
import { ProductCard } from "@/components/product-card";
import { Container } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { FilterMenus, FilterSheet } from "./filter-panel";
import { findProducts, GROUPS, ORIGINS, PRICES, usefulOptions, type ShopFilters } from "./filters";
import { changeFilters, clearFilters, toggleFilter, useShopFilters } from "./use-shop-filters";

/** One line that reaches the edges of a phone and scrolls inside itself. */
const chipRow = "no-scrollbar -mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6";

/** The shop with the filters from the page address. */
export default function ShopClient({ products }: { products: Product[] }) {
  return <ShopList products={products} filters={useShopFilters()} />;
}

/** `products` come with the page. The browser's own list replaces them once loaded, so a price changed today shows. */
export function ShopList({ products: sent, filters }: { products: Product[]; filters: ShopFilters }) {
  const loaded = useShopProducts();
  const products = loaded.length > 0 ? loaded : sent;
  const found = findProducts(products, filters);
  const groups = usefulOptions(GROUPS, products, filters.category);
  const onlyGroup = filters.category.length === 1 && GROUPS.find(({ id }) => id === filters.category[0]);

  const applied = [
    ...(filters.search ? [{ label: `“${filters.search}”`, remove: () => changeFilters(() => ({ search: "" })) }] : []),
    ...PRICES.filter(({ id }) => filters.price.includes(id)).map(({ id, label }) => ({ label, remove: () => toggleFilter("price", id) })),
    ...ORIGINS.filter(({ id }) => filters.origin.includes(id)).map(({ id, label }) => ({ label, remove: () => toggleFilter("origin", id) })),
  ];

  return (
    <>
      <div className="festive under-garland relative isolate overflow-hidden pt-(--trim) festival:mb-5 festival:bg-sand lg:festival:mb-8">
        <FestivalPicture className="max-md:hidden" />
        <Container className="relative pt-5 sm:pt-8 lg:pt-10 festival:pb-5 lg:festival:pb-10">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="min-w-0 font-heading text-[1.75rem] leading-tight text-walnut [overflow-wrap:anywhere] sm:text-4xl">
              {filters.search ? `Results for “${filters.search}”` : onlyGroup ? onlyGroup.label : "Nuts and dried fruits"}
            </h1>
            <p role="status" className="text-sm tabular-nums text-muted-foreground sm:text-base">
              {found.length} {found.length === 1 ? "product" : "products"}
            </p>
          </div>
        </Container>
      </div>
      <Container className="pb-14 lg:pb-20">
        <div className="mt-3 flex flex-col gap-x-6 gap-y-1 sm:mt-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Type of product" className={cn(chipRow, "lg:-mx-1 lg:px-1")}>
            <GroupChip label="All" picture="/moments/guests.jpg" on={filters.category.length === 0} onClick={() => changeFilters(() => ({ category: [] }))} />
            {groups.map(({ id, label }) => (
              <GroupChip key={id} label={label} picture={SHOP_GROUPS.find(({ category }) => category === id)?.picture} on={filters.category.includes(id)} onClick={() => changeFilters(() => ({ category: [id] }))} />
            ))}
          </div>
          <FilterMenus products={products} filters={filters} className="hidden shrink-0 lg:flex" />
          <div className={cn(chipRow, "lg:hidden")}>
            <FilterSheet products={products} filters={filters} found={found.length} />
            <AppliedFilters applied={applied} />
          </div>
        </div>
        {applied.length > 0 && <div className="mt-3 hidden flex-wrap gap-2 lg:flex"><AppliedFilters applied={applied} /></div>}

        <h2 id="found" className="sr-only">Products</h2>
        {found.length > 0 ? (
          <ul aria-labelledby="found" className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:mt-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {found.map((product, index) => <li key={product.id}><ProductCard product={product} preload={index === 0} morph /></li>)}
          </ul>
        ) : (
          <div className="mt-6 rounded-xl border border-border bg-card px-6 py-12 text-center lg:mt-8 lg:py-16">
            <p className="font-heading text-2xl text-walnut">{products.length > 0 ? "Nothing found" : "The shelves are empty"}</p>
            <p className="mx-auto mt-2 max-w-sm text-base leading-relaxed text-muted-foreground">
              {products.length > 0 ? "No product fits all of this. Take a filter away or try another word." : "There is nothing to buy right now. Please look again soon."}
            </p>
            {products.length > 0 && <Button variant="cta" size="xl" className="mt-6" onClick={clearFilters}>Clear all</Button>}
          </div>
        )}
      </Container>
    </>
  );
}

function GroupChip({ label, picture, on, onClick }: { label: string; picture?: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-full border py-1 pl-1 pr-4 text-[0.9375rem] font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
        on ? "border-walnut bg-walnut text-white" : "border-walnut/25 text-walnut hover:border-walnut/60"
      )}
    >
      {picture ? <span className="relative size-9.5 overflow-hidden rounded-full bg-sand"><Image src={picture} alt="" fill sizes="76px" className="scale-125 object-cover" /></span> : <span className="w-2" />}
      {label}
    </button>
  );
}

function AppliedFilters({ applied }: { applied: { label: string; remove: () => void }[] }) {
  if (applied.length === 0) return null;
  return (
    <>
      {applied.map(({ label, remove }) => (
        <button
          key={label}
          type="button"
          onClick={remove}
          aria-label={`Remove ${label}`}
          className="flex h-11 max-w-[75vw] shrink-0 items-center gap-1.5 rounded-full bg-sand px-4 text-sm font-medium text-walnut outline-none hover:bg-walnut/10 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="truncate">{label}</span> <X className="size-4 shrink-0" />
        </button>
      ))}
      <Button variant="link" size="touch" className="px-2 text-terracotta" onClick={clearFilters}>Clear all</Button>
    </>
  );
}
