import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { findPost, headingId, type Block } from "@/lib/blog";
import type { Product } from "@/lib/data";
import { findSameProduct } from "@/lib/same-product";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";

/**
 * Turns [words](address) into links and **words** into bold. All other signs stay text. A link to a
 * product goes to the address that the shop uses today, and stays plain text if it is not sold.
 */
export function RichText({ text, products }: { text: string; products: Product[] }) {
  return text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/).map((part, index) => {
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    const style = "font-medium text-terracotta underline underline-offset-4 hover:text-terracotta-dark";
    if (link) {
      // An article that is still a draft has no page on the live site, so its name stays plain text.
      const article = /^\/blog\/([^#?/]+)/.exec(link[2]);
      if (article && !findPost(article[1])) return <Fragment key={index}>{link[1]}</Fragment>;
      const sold = /^\/product\/([^#?/]+)$/.exec(link[2]);
      const product = sold && findSameProduct(products, sold[1]);
      if (sold && !product) return <Fragment key={index}>{link[1]}</Fragment>;
      if (product) return <Link key={index} href={`/product/${product.slug}`} className={style}>{link[1]}</Link>;
      return link[2].startsWith("/") || link[2].startsWith("#") ? (
        <Link key={index} href={link[2]} className={style}>{link[1]}</Link>
      ) : (
        <a key={index} href={link[2]} target="_blank" rel="noopener" className={style}>{link[1]}</a>
      );
    }
    if (part.startsWith("**")) return <strong key={index} className="font-semibold text-walnut">{part.slice(2, -2)}</strong>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function PostBody({ blocks, products }: { blocks: Block[]; products: Product[] }) {
  return (
    <div className="space-y-5 text-[1.0625rem] leading-[1.7] text-[#4A3A26] sm:text-lg">
      {blocks.map((block, index) => <BlockView key={index} block={block} products={products} />)}
    </div>
  );
}

/** Stays in view while a wide table scrolls sideways on a phone. */
const firstColumn = "sticky left-0 max-w-[38vw] bg-card pl-4";

function BlockView({ block, products }: { block: Block; products: Product[] }) {
  switch (block.type) {
    case "h2":
      return <h2 id={headingId(block.text)} className="scroll-mt-24 pt-6 font-heading text-[1.625rem] leading-tight text-walnut sm:text-3xl">{block.text}</h2>;
    case "h3":
      return <h3 id={headingId(block.text)} className="scroll-mt-24 pt-2 text-xl font-semibold leading-snug text-walnut">{block.text}</h3>;
    case "p":
      return <p><RichText text={block.text} products={products} /></p>;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={`${block.ordered ? "list-decimal" : "list-disc"} space-y-2 pl-6 marker:text-terracotta`}>
          {block.items.map((item) => <li key={item} className="pl-1"><RichText text={item} products={products} /></li>)}
        </List>
      );
    }
    case "table":
      return (
        <figure className="-mx-4 sm:mx-0">
          <div tabIndex={0} role="region" aria-label={block.caption} className="overflow-x-auto bg-card sm:rounded-xl sm:border sm:border-border">
            <table className={cn("w-full border-collapse text-left text-base leading-snug", block.head.length > 3 && "min-w-[32rem]")}>
              <caption className="sr-only">{block.caption}</caption>
              <thead><tr className="border-b border-walnut/25">{block.head.map((cell, column) => <th key={cell} scope="col" className={cn("px-3 py-3 align-bottom font-semibold text-walnut sm:px-4", column === 0 && firstColumn)}>{cell}</th>)}</tr></thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.join("|")} className="border-b border-border last:border-0">
                    {row.map((cell, column) =>
                      column === 0
                        ? <th key={column} scope="row" className={cn("px-3 py-3 align-top font-semibold text-walnut sm:px-4", firstColumn)}><RichText text={cell} products={products} /></th>
                        : <td key={column} className="px-3 py-3 align-top sm:px-4"><RichText text={cell} products={products} /></td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figcaption className="mt-2 px-4 text-sm text-muted-foreground sm:px-0">{block.caption}</figcaption>
        </figure>
      );
    case "note":
      return (
        <aside className="rounded-xl bg-sand p-4 sm:p-5">
          <p className="font-semibold text-walnut">{block.title}</p>
          <p className="mt-1 text-base leading-relaxed"><RichText text={block.text} products={products} /></p>
        </aside>
      );
    case "picture":
      return (
        <figure>
          <Image src={block.src} alt={block.alt} width={1200} height={800} sizes="(max-width: 767px) 100vw, 720px" className="aspect-[3/2] w-full rounded-xl object-cover" />
          {block.caption && <figcaption className="mt-2 text-sm text-muted-foreground">{block.caption}</figcaption>}
        </figure>
      );
    case "products": {
      const shown = block.slugs.flatMap((slug) => findSameProduct(products, slug) ?? []);
      if (shown.length === 0) return null;
      return (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 py-2 sm:grid-cols-3">
          {/* On phones an odd last card would stand alone in its row. */}
          {shown.map((product) => <li key={product.id} className="max-sm:nth-[2n+3]:last:hidden"><ProductCard product={product} sizes="(max-width: 639px) 50vw, 230px" /></li>)}
        </ul>
      );
    }
  }
}
