import Image from "next/image";
import type { Product } from "@/lib/data";
import { usesOf } from "@/lib/moments";
import { cn } from "@/lib/utils";
import { Section } from "@/components/site/section";

/** What this product is good for, with one kitchen tip each. Nothing shows when we have no idea yet. */
export function Uses({ product }: { product: Product }) {
  const uses = usesOf(product.slug);
  if (uses.length === 0) return null;
  return (
    <Section className="bg-sand" aria-labelledby="uses">
      <h2 id="uses" className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Ways to use it</h2>
      <ul className={cn(
        "no-scrollbar mt-6 grid gap-4 sm:mt-8 sm:gap-6",
        // On phones they stand in one row to swipe through, with the next one peeping in.
        "max-sm:-mx-4 max-sm:snap-x max-sm:scroll-px-4 max-sm:grid-flow-col max-sm:overflow-x-auto max-sm:px-4",
        uses.length > 1 ? "max-sm:auto-cols-[82%]" : "max-sm:auto-cols-[100%]",
        uses.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
      )}>
        {uses.map(({ id, name, tip, picture, alt }) => (
          <li key={id} className="flex snap-start flex-col overflow-hidden rounded-xl bg-card sm:reveal">
            <span className={cn("relative block", uses.length === 3 ? "aspect-[4/3]" : "aspect-[4/3] lg:aspect-[2/1]")}>
              <Image src={picture} alt={alt} fill sizes="(max-width: 639px) 82vw, (max-width: 1279px) 48vw, 600px" className="object-cover" />
            </span>
            <span className="block p-4 sm:p-5">
              <span className="block font-heading text-xl leading-tight text-walnut sm:text-2xl">{name}</span>
              <span className="mt-1.5 block text-base leading-relaxed text-muted-foreground">{tip}</span>
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
