"use client";

import { useId } from "react";
import { Popover } from "@base-ui/react/popover";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox, Radio } from "@/components/ui/checkbox";
import { SelectField } from "@/components/ui/select-field";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ORIGINS, PRICES, SORTS, usefulOptions, type ShopFilters } from "./filters";
import { changeFilters, clearFilters, toggleFilter } from "./use-shop-filters";

/** A list of choices: several with checkboxes, or one with radio buttons. */
function Choices({ title, options, chosen, onChoose, one, titleHidden }: {
  title: string;
  options: { id: string; label: string }[];
  chosen: string[];
  onChoose: (id: string) => void;
  one?: boolean;
  titleHidden?: boolean;
}) {
  const name = useId();
  const Input = one ? Radio : Checkbox;
  return (
    <fieldset>
      <legend className={titleHidden ? "sr-only" : "pb-1 text-sm font-semibold text-muted-foreground"}>{title}</legend>
      {options.map(({ id, label }) => (
        <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 text-base text-walnut">
          <Input name={name} checked={chosen.includes(id)} onChange={() => onChoose(id)} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

/** Price and origin. One of them is left out when every product would give the same answer. */
function filterLists(products: Product[], filters: ShopFilters) {
  return ([
    { name: "price", title: "Price", options: usefulOptions(PRICES, products, filters.price) },
    { name: "origin", title: "Origin", options: usefulOptions(ORIGINS, products, filters.origin) },
  ] as const).filter(({ name, options }) => options.length > 1 || filters[name].length > 0);
}

const chooseSort = (sort: string) => changeFilters(() => ({ sort }));

/** Phones and tablets: everything in one sheet from below, with the result count on its button. */
export function FilterSheet({ products, filters, found, className }: {
  products: Product[];
  filters: ShopFilters;
  found: number;
  className?: string;
}) {
  const active = filters.price.length + filters.origin.length;
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="quiet" size="touch" className={className} />}>
        <SlidersHorizontal /> Filter and sort{active > 0 && ` (${active})`}
      </SheetTrigger>
      <SheetContent side="bottom" showCloseButton={false} className="max-h-[88dvh] gap-0 rounded-t-xl bg-background">
        <div className="flex shrink-0 items-center justify-between border-b border-border py-2 pl-4 pr-2">
          <SheetTitle className="text-xl">Filter and sort</SheetTitle>
          <SheetClose render={<Button variant="ghost" size="icon-touch" aria-label="Close" />}><X /></SheetClose>
        </div>
        <div className="grid min-h-0 flex-1 gap-6 overflow-y-auto overscroll-contain px-4 py-5 sm:grid-cols-3">
          <Choices one title="Sort by" options={SORTS} chosen={[filters.sort]} onChoose={chooseSort} />
          {filterLists(products, filters).map(({ name, title, options }) => (
            <Choices key={name} title={title} options={options} chosen={filters[name]} onChoose={(id) => toggleFilter(name, id)} />
          ))}
        </div>
        <div className="flex shrink-0 gap-3 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button variant="quiet" size="xl" className="px-4" onClick={clearFilters}>Clear all</Button>
          <SheetClose render={<Button variant="cta" size="xl" className="min-w-0 flex-1 px-3" />}>
            {found === 0 ? "Nothing found" : `Show ${found} ${found === 1 ? "product" : "products"}`}
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Computers: a small list under each button, and the order beside them. */
export function FilterMenus({ products, filters, className }: { products: Product[]; filters: ShopFilters; className?: string }) {
  const sortId = useId();
  return (
    <div className={cn("items-center gap-2", className)}>
      {filterLists(products, filters).map(({ name, title, options }) => (
        <Popover.Root key={name}>
          <Popover.Trigger render={<Button variant="quiet" size="touch" />}>
            {title}{filters[name].length > 0 && ` (${filters[name].length})`} <ChevronDown />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner align="start" sideOffset={6} className="z-30">
              <Popover.Popup aria-label={title} className="min-w-52 rounded-xl border border-border bg-card px-4 py-2 shadow-lg outline-none">
                <Choices titleHidden title={title} options={options} chosen={filters[name]} onChoose={(id) => toggleFilter(name, id)} />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      ))}
      <label htmlFor={sortId} className="ml-2 text-sm text-muted-foreground">Sort by</label>
      <SelectField
        id={sortId}
        title="Sort by"
        options={SORTS.map(({ id, label }) => ({ value: id, label }))}
        value={filters.sort}
        onValueChange={chooseSort}
        className="h-11 border-walnut/25 bg-transparent px-4 text-sm font-semibold hover:border-walnut/50"
      />
    </div>
  );
}
