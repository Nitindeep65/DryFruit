"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { foodsForBowls, smallestPack } from "@/lib/bowl-foods";
import type { Product } from "@/lib/data";
import { packSize, rupees, shortName } from "@/lib/format";
import { amount, foodsThatFit, gramsFor, LARGE_ORDER, MOST_PEOPLE, PLANS, shareAmong, sumOf, withComma, type Plan } from "@/lib/how-much";
import { useCart } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/site/product-image";
import { Button, buttonVariants } from "@/components/ui/button";
import css from "./how-much.module.css";

/** So many bowls fit on the tray. For more people it says so. */
const BOWLS = 24;
/** With more people one press adds more of them. */
const stepAt = (people: number) => (people >= 100 ? 25 : people >= 20 ? 5 : 1);

/**
 * How many are you, for how long, and what goes in? A bowl for each person lands on the table, and the
 * packs that cost least go into the cart with one press. Its text is light, so give it a dark ground.
 */
export function HowMuch({ products, people: first = 6, plan: firstPlan = "evening", onChange }: {
  products: Product[];
  people?: number;
  plan?: Plan["id"];
  /** The number and the occasion, each time one is changed. */
  onChange?: (people: number, plan: Plan["id"]) => void;
}) {
  const id = useId();
  const { addItem, setIsOpen } = useCart();
  const foods = foodsForBowls(products);
  const [people, setPeople] = useState(first);
  const [typing, setTyping] = useState<string | null>(null);
  const [planId, setPlanId] = useState<Plan["id"]>(firstPlan);
  /** The ids of the foods, once the shopper has chosen. Until then as many as suit the amount. */
  const [picked, setPicked] = useState<string[] | null>(null);
  if (foods.length === 0) return null;

  const plan = PLANS.find((each) => each.id === planId)!;
  const needed = gramsFor(people, plan);
  const inside = picked ? foods.filter(({ product }) => picked.includes(product.id)) : foods.slice(0, foodsThatFit(needed, foods.map(smallestPack)));
  const lines = shareAmong(needed, inside.map(({ packs }) => packs)).map((chosen, index) => ({
    product: inside[index].product, chosen, price: chosen.reduce((sum, { pack, count }) => sum + pack.price * count, 0),
  }));
  const total = lines.reduce((sum, { price }) => sum + price, 0);
  const bought = lines.reduce((sum, { chosen }) => sum + chosen.reduce((all, { pack, count }) => all + pack.grams * count, 0), 0);
  const large = needed >= LARGE_ORDER;

  const change = (to: number, on = planId) => {
    const next = Math.max(1, Math.min(MOST_PEOPLE, Math.round(to) || 1));
    setPeople(next);
    setPlanId(on);
    onChange?.(next, on);
  };
  const step = (way: 1 | -1) => {
    setTyping(null);
    change(people + way * stepAt(way < 0 ? people - 1 : people));
  };
  // The last food stays: an empty bowl is no answer.
  const toggle = (food: string) => {
    const now = inside.map(({ product }) => product.id);
    setPicked(!now.includes(food) ? [...now, food] : now.length > 1 ? now.filter((other) => other !== food) : now);
  };
  const add = () => {
    lines.forEach(({ product, chosen }) => chosen.forEach(({ pack, count }) => addItem(product, pack.pack, count, null, false)));
    setIsOpen(true);
  };
  const enquiry = `${amount(needed)} for ${withComma(people)} people: ${inside.map(({ product }) => shortName(product.name)).join(", ")}`;

  const round = "grid size-13 shrink-0 cursor-pointer place-items-center rounded-lg border border-cream/40 text-cream outline-none transition-colors hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr] xl:gap-x-16">
      <div className="flex flex-col gap-6">
        <div>
          <label htmlFor={`${id}-people`} className="block text-base font-semibold text-cream">How many people?</label>
          <div className="mt-2.5 flex items-center gap-2">
            <button type="button" className={round} aria-label="Fewer people" disabled={people <= 1} onClick={() => step(-1)}><Minus className="size-5" /></button>
            <input
              id={`${id}-people`}
              inputMode="numeric"
              autoComplete="off"
              value={typing ?? people}
              onFocus={(event) => event.target.select()}
              onChange={(event) => {
                const text = event.target.value.replace(/\D/g, "");
                setTyping(Number(text) > MOST_PEOPLE ? String(MOST_PEOPLE) : text);
                if (text) change(Number(text));
              }}
              onBlur={() => setTyping(null)}
              className="h-13 w-24 rounded-lg border border-cream/40 bg-transparent text-center text-2xl font-bold tabular-nums text-cream caret-cream outline-none focus-visible:border-cream focus-visible:outline-2 focus-visible:outline-cream"
            />
            <button type="button" className={round} aria-label="More people" disabled={people >= MOST_PEOPLE} onClick={() => step(1)}><Plus className="size-5" /></button>
          </div>
          {people === MOST_PEOPLE && <p role="status" className="mt-2 text-sm text-cream/85">It counts up to {withComma(MOST_PEOPLE)} people.</p>}
        </div>

        <Choices label="For">
          {PLANS.map(({ id: each, label }) => (
            <Choice key={each} pressed={each === planId} onClick={() => change(people, each)}>{label}</Choice>
          ))}
        </Choices>

        {foods.length > 1 && (
          <Choices label="What goes in?">
            {foods.map(({ product }) => (
              <Choice key={product.id} pressed={inside.some((food) => food.product === product)} onClick={() => toggle(product.id)} picture={product}>{shortName(product.name)}</Choice>
            ))}
          </Choices>
        )}
      </div>

      <Tray people={people} foods={inside.map(({ product }) => product)} text={amount(needed)} />

      <div className="rounded-2xl bg-cream p-4 text-walnut sm:p-6 lg:col-start-1 lg:row-start-2 lg:self-end">
        <p aria-live="polite" className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="text-[1.625rem] font-bold leading-tight tabular-nums">{amount(needed)}</span>
          <span className="text-sm text-muted-foreground">{sumOf(people, plan)}</span>
        </p>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {lines.map(({ product, chosen, price }) => (
            <li key={product.id} className="flex items-baseline justify-between gap-3 py-2.5 text-[0.9375rem]">
              <Link href={`/product/${product.slug}`} className="-my-2.5 min-w-0 py-2.5 font-semibold underline-offset-4 hover:underline">{shortName(product.name)}</Link>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {chosen.map(({ pack, count }) => `${count} × ${packSize(pack.pack)}`).join(" + ")}
                {!large && <span className="ml-3 inline-block min-w-14 text-right font-semibold text-walnut">{rupees(price)}</span>}
              </span>
            </li>
          ))}
        </ul>
        {large ? (
          <>
            <Link href={`/gifting?inside=${encodeURIComponent(enquiry)}#enquiry`} className={buttonVariants({ variant: "cta", size: "xl", className: "mt-4 w-full" })}>Ask for a price for {amount(needed)}</Link>
            <p className="mt-2.5 text-sm text-muted-foreground">For this much we agree on the price with you first.</p>
          </>
        ) : (
          <>
            <Button variant="cta" size="xl" className="mt-4 w-full tabular-nums" data-count="add-to-cart" onClick={add}><ShoppingBag /> Add to cart · {rupees(total)}</Button>
            <p className="mt-2.5 text-sm text-muted-foreground">The cheapest packs{lines.length > 1 && " for an even mix"}. Together they hold {amount(bought)}{bought - needed >= 50 && `, so ${amount(bought - needed)} is left for later`}.</p>
          </>
        )}
      </div>
    </div>
  );
}

function Choices({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden="true" className="text-base font-semibold text-cream">{label}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Choice({ pressed, onClick, picture, children }: { pressed: boolean; onClick: () => void; picture?: Product; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn("flex h-11 cursor-pointer items-center gap-2 rounded-full border border-cream/40 px-4 text-[0.9375rem] font-medium text-cream outline-none transition-colors duration-200 hover:border-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:text-walnut", picture && "pl-1.5")}
    >
      {picture && <span className={cn("relative size-8 overflow-hidden rounded-full bg-sand transition-opacity", !pressed && "opacity-60")}><ProductImage src={picture.images[0]} alt="" category={picture.category} sizes="32px" /></span>}
      {children}
    </button>
  );
}

/** Where the bowls stand, in percent of the tray: how large they are, and how far from the middle the outer and the inner ring. */
const placesFor = (bowls: number) =>
  bowls <= 4 ? { size: 30, rings: [31] } : bowls <= 6 ? { size: 26, rings: [34] } : bowls <= 8 ? { size: 23, rings: [36] } : bowls <= 12 ? { size: 17, rings: [40, 21.5] } : { size: 14.5, rings: [41.5, 24] };
const LARGEST = 30;

/** A round tray with one bowl for each person and the amount in the middle. When someone comes, the others move together. */
function Tray({ people, foods, text }: { people: number; foods: Product[]; text: string }) {
  const shown = Math.min(people, BOWLS);
  const { size, rings } = placesFor(shown);
  const outer = rings.length > 1 ? Math.ceil((shown * 2) / 3) : shown;
  return (
    <div className="flex flex-col items-center justify-center lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
      <div className="relative aspect-square w-full max-w-80 rounded-full bg-[#6B4022] shadow-[inset_0_0_0_0.5rem_#5C3519,0_1.5rem_2.5rem_-1.5rem_#1A0D05] sm:max-w-md lg:max-w-[38rem] lg:shadow-[inset_0_0_0_0.875rem_#5C3519,0_2rem_3rem_-1.5rem_#1A0D05]">
        <p aria-hidden="true" className="absolute inset-0 grid place-items-center text-lg font-bold tabular-nums text-cream sm:text-2xl lg:text-3xl"><span key={text} className={css.changes}>{text}</span></p>
        <ul aria-hidden="true">
          {Array.from({ length: shown }, (_, index) => {
            const inner = index >= outer;
            const angle = inner ? ((index - outer + 0.5) / (shown - outer)) * 360 : (index / outer) * 360;
            const product = foods[index % foods.length];
            // Percent of the bowl's own size, because that is what translate counts in.
            const away = ((inner ? rings[1] : rings[0]) / LARGEST) * 100;
            return (
              <li key={index} className={css.place} style={{ transform: `rotate(${angle - 90}deg) translateX(${away}%) rotate(${90 - angle}deg) scale(${size / LARGEST})` }}>
                <span className={cn(css.bowl, "block size-full rounded-full bg-[#33442A] p-[7%]")}>
                  <span className="relative block size-full overflow-hidden rounded-full bg-sand"><ProductImage src={product.images[0]} alt="" category={product.category} sizes="(max-width: 1023px) 130px, 190px" className="scale-[1.6]" /></span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-4 text-center text-sm text-cream/85">{people > BOWLS ? `The first ${BOWLS} of ${withComma(people)} bowls. One for each person.` : "One bowl for each person."}</p>
    </div>
  );
}
