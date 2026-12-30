import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SHOP_GROUPS } from "@/lib/shop-facts";
import { cn } from "@/lib/utils";
import { Container } from "@/components/site/section";

const [nuts, driedFruits, honey] = SHOP_GROUPS;
const link = (category: string) => `/shop?category=${category}`;

/** Big picture first, then the smaller groups beside it. */
const tiles = [
  { ...nuts, href: link(nuts.category), size: "col-span-2 aspect-[4/3] sm:aspect-[2/1] lg:row-span-2 lg:aspect-auto", small: false, look: "object-[50%_55%]", sizes: "(max-width: 1023px) 100vw, 620px" },
  { ...driedFruits, href: link(driedFruits.category), size: "col-span-2 aspect-[2/1] lg:aspect-[2.2/1]", small: false, look: "object-[60%_35%]", sizes: "(max-width: 1023px) 100vw, 620px" },
  { ...honey, href: link(honey.category), size: "aspect-square lg:aspect-[1.08/1]", small: true, look: "object-[45%_40%]", sizes: "(max-width: 1023px) 50vw, 300px" },
  { label: "Gifts", note: "Boxes for family and work", href: "/gifting", picture: "/products/gift-box.jpg", size: "aspect-square lg:aspect-[1.08/1]", small: true, look: "object-[50%_55%]", sizes: "(max-width: 1023px) 50vw, 300px" },
];

export function Groups() {
  return (
    <section aria-labelledby="groups" className="pb-12 sm:pb-16 lg:pb-20">
      <Container>
        <h2 id="groups" className="sr-only">Shop by type</h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {tiles.map((tile) => (
            <li key={tile.href} className={cn("reveal", tile.size)}>
              <Link href={tile.href} className="group relative block size-full overflow-hidden rounded-xl rounded-bl-none bg-[#E9DCC8]">
                <Image src={tile.picture} alt="" fill sizes={tile.sizes} className={cn("object-cover transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-105", tile.look)} />
                {/* The label is cut out of the corner of the picture. */}
                <span className="absolute -bottom-px -left-px max-w-[88%] rounded-tr-xl bg-background pb-0.5 pl-px pr-4 pt-3 sm:pr-6 sm:pt-4">
                  <Corner className="-top-[1.36rem] left-0" /><Corner className="-right-[1.36rem] bottom-0" />
                  <span className="flex items-center gap-1.5 font-heading text-xl leading-tight text-walnut sm:text-3xl">
                    {tile.label}
                    <ArrowUpRight className="size-5 shrink-0 text-terracotta transition-transform duration-200 sm:size-6 [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:group-hover:translate-x-0.5" strokeWidth={1.75} />
                  </span>
                  <span className={cn("mt-0.5 block text-sm leading-snug text-muted-foreground sm:text-base", tile.small && "max-sm:hidden")}>{tile.note}</span>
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
