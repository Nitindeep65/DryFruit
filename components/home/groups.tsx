import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/lib/data";
import { groupsWith } from "@/lib/groups-on-sale";
import { namesOfKinds } from "@/lib/same-product";
import { cn } from "@/lib/utils";
import { Container } from "@/components/site/section";
import css from "./home.module.css";

/** What of each picture must stay in sight. */
const LOOK: Record<string, string> = { nuts: "object-[50%_55%]", "dried-fruits": "object-[60%_35%]", mixes: "object-[45%_40%]" };

/** Big picture first, then the others beside it. Only groups that hold something, so nobody opens an empty shelf. */
export function Groups({ products }: { products: Product[] }) {
  const tiles = [
    ...groupsWith(products).map(({ category, label, picture }) => ({ label, picture, look: LOOK[category], href: `/shop?category=${category}`, note: namesOfKinds(products.filter((product) => product.category === category)) })),
    { label: "Gifts", note: "Boxes for family and work", href: "/gifting", picture: "/products/gift-box.jpg", look: "object-[50%_55%]" },
  ];
  /** The last two share a row when there are four, otherwise each has its own. */
  const small = (index: number) => tiles.length === 4 && index > 1;
  return (
    <section aria-labelledby="groups" className={cn("pb-12 sm:pb-16 lg:pb-24", tiles.length === 1 && "pt-12 sm:pt-16")}>
      <Container>
        <h2 id="groups" className="sr-only">Shop by type</h2>
        <ul className={cn("grid grid-cols-2 gap-3 sm:gap-4", tiles.length > 1 && "lg:grid-cols-4")}>
          {tiles.map((tile, index) => (
            <li key={tile.href} className={cn("reveal", small(index) ? "aspect-square lg:aspect-[1.08/1]" : index === 0 ? cn("col-span-2 aspect-[4/3] sm:aspect-[2/1]", tiles.length > 1 && "lg:row-span-2 lg:aspect-auto") : "col-span-2 aspect-[2/1] lg:aspect-[2.1/1]")}>
              <Link href={tile.href} className="group relative block size-full overflow-clip rounded-xl rounded-bl-none bg-[#E9DCC8]">
                <span className={cn(css.slow, "absolute inset-0")}>
                  <Image src={tile.picture} alt="" fill sizes={small(index) ? "(max-width: 1023px) 50vw, 340px" : "(max-width: 1023px) 110vw, 690px"} className={cn("object-cover transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-105", tile.look)} />
                </span>
                {/* The label is cut out of the corner of the picture. */}
                <span className="absolute -bottom-px -left-px max-w-[88%] rounded-tr-xl bg-background pb-0.5 pl-px pr-4 pt-3 sm:pr-6 sm:pt-4">
                  <Corner className="-top-[1.36rem] left-0" /><Corner className="-right-[1.36rem] bottom-0" />
                  <span className={cn("flex items-center gap-1.5 font-heading leading-tight text-walnut sm:text-3xl", small(index) ? "text-lg" : "text-xl")}>
                    {tile.label}
                    <ArrowUpRight className={cn("size-5 shrink-0 text-terracotta transition-transform duration-200 sm:size-6 [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:group-hover:translate-x-0.5", small(index) && "max-sm:hidden")} strokeWidth={1.75} />
                  </span>
                  <span className={cn("mt-0.5 block text-sm leading-snug text-muted-foreground sm:text-base", small(index) && "max-sm:hidden")}>{tile.note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** Rounds the inner corner where the label meets the picture. */
function Corner({ className }: { className: string }) {
  return <svg viewBox="0 0 20 20" className={cn("absolute size-[1.4rem] text-background", className)} aria-hidden="true"><path d="M0 0v20h20C9 20 0 11 0 0Z" fill="currentColor" /></svg>;
}
