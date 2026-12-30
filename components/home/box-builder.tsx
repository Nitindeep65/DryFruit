"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/data";
import { shortName } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/site/product-image";
import { bigTitle, Container } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import css from "./home.module.css";

const PARTS = 6;

/** Fill the six parts of a gift box, then ask for a price for exactly that box. */
export function BoxBuilder({ products }: { products: Product[] }) {
  // Resin does not go into an open box.
  const choices = products.filter(({ slug, category }) => !slug.includes("shilajit") && category !== "gift-boxes").slice(0, 8);
  const [parts, setParts] = useState(() => Array.from({ length: PARTS }, (_, index) => index % Math.max(1, choices.length)));
  const [open, setOpen] = useState(0);
  // The part that was filled last: only there something drops in.
  const [filled, setFilled] = useState<number>();
  if (choices.length < 2) return null;

  const fill = (choice: number) => {
    setParts(parts.map((now, index) => (index === open ? choice : now)));
    setFilled(open);
    setOpen((open + 1) % PARTS);
  };
  const counted = choices.flatMap((product, choice) => {
    const count = parts.filter((part) => part === choice).length;
    return count ? [`${shortName(product.name)}${count > 1 ? ` (${count} parts)` : ""}`] : [];
  });
  const inside = `A box with ${PARTS} parts: ${counted.join(", ")}`;

  return (
    <section className="overflow-clip" aria-labelledby="box">
      <Container className="grid items-center gap-x-14 gap-y-8 py-12 sm:py-16 lg:grid-cols-2 lg:py-24">
        <div className={cn(css.box, "relative rounded-2xl bg-[#6B4022] p-2.5 shadow-[0_2rem_3rem_-1.75rem_#3D291499] sm:p-4")}>
          <ul className="grid grid-cols-3 gap-2 sm:gap-3">
            {parts.map((choice, index) => {
              const product = choices[choice];
              return (
                <li key={index}>
                  <button
                    type="button"
                    aria-pressed={index === open}
                    aria-label={`Part ${index + 1}: ${shortName(product.name)}`}
                    onClick={() => setOpen(index)}
                    className={cn("relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-[#4A2A14] outline-none ring-offset-2 ring-offset-[#6B4022] transition-shadow focus-visible:ring-3 focus-visible:ring-cream", index === open && "ring-3 ring-gold")}
                  >
                    <span key={choice} className={cn("absolute inset-0", index === filled && css.drop)}><ProductImage src={product.images[0]} alt="" category={product.category} sizes="(max-width: 1023px) 60vw, 400px" className={cn("object-[50%_42%]", product.slug.includes("honey") ? "scale-[1.35]" : "scale-[1.9]")} /></span>
                    <span className="absolute inset-0 rounded-lg shadow-[inset_0_0.5rem_1rem_#2A160A99]" />
                  </button>
                </li>
              );
            })}
          </ul>
          <Lid />
        </div>

        <div>
          <h2 id="box" className={cn("text-walnut", bigTitle)}>Put a gift box together</h2>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            Tap a part of the box, then choose what goes in. For weddings, Ramadan, the office or people you miss.
          </p>
          <div role="group" aria-label={`Fill part ${open + 1}`} className="mt-5 flex flex-wrap gap-2">
            {choices.map((product, choice) => (
              <button
                key={product.id}
                type="button"
                aria-pressed={parts[open] === choice}
                onClick={() => fill(choice)}
                className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-walnut/25 pl-1.5 pr-3.5 text-sm font-semibold text-walnut transition-colors hover:border-walnut/60 aria-pressed:border-walnut aria-pressed:bg-walnut aria-pressed:text-white"
              >
                <span className="relative size-8 overflow-hidden rounded-md bg-sand"><ProductImage src={product.images[0]} alt="" category={product.category} sizes="32px" /></span>
                {shortName(product.name)}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-5 max-w-lg text-base leading-relaxed text-walnut">{counted.join(" · ")}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href={`/gifting?inside=${encodeURIComponent(inside)}#enquiry`} className={buttonVariants({ variant: "cta", size: "xl" })}>Ask for a price</Link>
            <p className="text-sm text-muted-foreground">We agree on weights and price with you first.</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** The carved lid. It slides off while the box comes into view, and never takes a tap. */
function Lid() {
  return (
    <div aria-hidden="true" className={cn(css.lid, "pointer-events-none absolute -inset-1 z-10 rounded-2xl border border-[#8A5A34] bg-[#5C3519] p-4 shadow-[0_1rem_2rem_-1rem_#2A160ACC] sm:p-6")}>
      <div className="relative grid size-full place-items-center overflow-hidden rounded-lg border-2 border-gold/60">
        <span className="khatamband absolute inset-0 opacity-40" />
        <span className="relative rounded-lg border-2 border-gold/60 bg-[#5C3519] px-6 py-3 font-heading text-2xl text-gold sm:px-9 sm:py-4 sm:text-4xl">ValleyNuts</span>
      </div>
    </div>
  );
}
