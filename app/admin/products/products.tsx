"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Plus, Search, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { ProductImage } from "@/components/site/product-image";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { unprovenWords } from "@/lib/claim-check";
import { packSize, rupees } from "@/lib/format";
import { oddPacks } from "@/lib/price-check";
import type { DBProduct } from "@/lib/product-conversion";
import { productPictures } from "@/lib/product-pictures";
import { cn } from "@/lib/utils";
import { askAdmin } from "../admin-fetch";
import { Choice, number, PageTitle, Problem } from "../parts";
import { useFresh } from "../use-fresh";
import { bySize, categoryName, draftOf, packsToSave } from "./product";
import { ProductForm } from "./product-form";

type Show = "all" | "out" | "check";

const inStock = (product: DBProduct) => product.variants.some((pack) => pack.inStock);

/** What the owner should look at, in a few words each. */
function toCheck({ name, shortDescription, description, certifications, variants }: DBProduct, meant: Record<string, number>) {
  const packs = variants.map((pack) => ({ sku: pack.sku, weight: pack.weight, weightUnit: pack.weightUnit ?? "g", price: pack.price / 100 }));
  const prices = oddPacks(name, packs, meant).map((pack) => `${packSize(pack)} for ${rupees(pack.price)}`);
  const words = unprovenWords(shortDescription, description, certifications?.join("\n"));
  return [
    variants.length === 0 && "No pack size, so the shop does not show it",
    prices.length > 0 && `Check the price: ${prices.join(", ")}`,
    words.length > 0 && `The text needs proof for: ${words.join(", ")}`,
  ].filter((line) => line !== false);
}

export function Products({ start }: { start: Show }) {
  const [products, setProducts] = useState<DBProduct[] | null>(null);
  const [meant, setMeant] = useState<Record<string, number>>({});
  const [problem, setProblem] = useState("");
  const [search, setSearch] = useState("");
  const [show, setShow] = useState<Show>(start);
  const [open, setOpen] = useState<DBProduct | "new" | null>(null);
  const [confirm, question] = useConfirm();

  const load = useCallback(async () => {
    try {
      const [{ products }, { meantPrices }] = await Promise.all([
        askAdmin<{ products: DBProduct[] }>("/api/products?limit=500", { cache: "no-store" }),
        // Without them the page only asks about a price again.
        askAdmin<{ meantPrices: Record<string, number> }>("/api/admin/settings").catch(() => ({ meantPrices: {} })),
      ]);
      setMeant(meantPrices);
      setProducts(products);
      setProblem("");
    } catch (error) {
      setProblem((error as Error).message);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  useFresh(load);

  const switchStock = async (product: DBProduct, on: boolean) => {
    const sizes = product.variants.length;
    if (on && sizes > 1) {
      const all = await confirm({ title: `Are all ${sizes} sizes back in stock?`, text: `Shoppers can then buy every size of ${product.name}.`, action: "Yes, all sizes", keep: "Choose the sizes", harmless: true });
      if (!all) return setOpen(product);
    }
    const packs = draftOf(product).packs.map((pack) => ({ ...pack, inStock: on }));
    const mark = (value: boolean) => setProducts((now) => now?.map((each) => (each.id === product.id ? { ...each, variants: each.variants.map((pack) => ({ ...pack, inStock: value })) } : each)) ?? null);
    mark(on);
    try {
      await askAdmin(`/api/products/${product.slug}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inStock: on, variants: packsToSave(packs) }) });
      toast.success(on ? `${product.name} can be bought again.` : `${product.name} is sold out in the shop now.`);
    } catch (error) {
      toast.error((error as Error).message);
    }
    await load();
  };

  const checks = new Map(products?.map((product) => [product.id, toCheck(product, meant)]));
  const counts = { all: products?.length ?? 0, out: products?.filter((product) => !inStock(product)).length ?? 0, check: [...checks.values()].filter(({ length }) => length > 0).length };
  const words = search.trim().toLowerCase();
  const shown = products
    ?.filter((product) => show === "all" || (show === "out" ? !inStock(product) : checks.get(product.id)!.length > 0))
    .filter(({ name, origin, category }) => `${name} ${origin ?? ""} ${categoryName(category)}`.toLowerCase().includes(words))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-5">
      <PageTitle title="Products" text="Press a product to change its prices, packs, texts and pictures. The shop shows a change at once.">
        <Button variant="cta" size="touch" onClick={() => setOpen("new")}><Plus /> Add a product</Button>
      </PageTitle>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="search" aria-label="Search the products" placeholder="Name or place of origin" value={search} onChange={(event) => setSearch(event.target.value)} className="h-12 rounded-lg bg-card pl-11 text-base md:text-base" />
        </div>
        {products && (
          <Choice<Show>
            label="Which products" value={show} onChange={setShow}
            options={[{ value: "all", label: `All ${number(counts.all)}` }, { value: "out", label: `Sold out ${number(counts.out)}` }, { value: "check", label: `To check ${number(counts.check)}` }]}
          />
        )}
      </div>

      {problem && !products ? <Problem text={problem} onRetry={load} /> : !shown ? (
        <p role="status" className="py-12 text-center text-base text-muted-foreground">Loading the products…</p>
      ) : shown.length === 0 ? (
        <p className="rounded-xl border border-border bg-card px-5 py-12 text-center text-base text-muted-foreground">
          {counts.all === 0 ? "There is no product yet. Add the first one." : words ? "No product has this name or origin." : show === "out" ? "Nothing is sold out." : "Nothing to check. The prices and texts look fine."}
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {shown.map((product) => (
            <li key={product.id} className="relative flex items-center gap-4 p-4 sm:px-5 hover:bg-walnut/[0.03]">
              <div className="relative size-16 shrink-0 self-start overflow-hidden rounded-lg border border-border bg-muted sm:size-20">
                <ProductImage src={productPictures(product.slug, product.images)[0]} alt="" category={product.category} sizes="80px" />
              </div>
              <div className="min-w-0 flex-1">
                {/* The whole row opens the product. The switch lies above it. */}
                <button type="button" onClick={() => setOpen(product)} className="text-left text-base font-semibold text-walnut outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50">{product.name}</button>
                <p className="text-sm text-muted-foreground">{[categoryName(product.category), product.origin].filter(Boolean).join(" · ")}</p>
                <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-base text-walnut tabular-nums">
                  {product.variants.map((pack) => ({ ...pack, weightUnit: pack.weightUnit ?? "g" })).sort(bySize).map((pack) => (
                    <span key={pack.id} className={cn("whitespace-nowrap", !pack.inStock && "text-muted-foreground")}>{packSize(pack)} <strong className="font-semibold">{rupees(pack.price / 100)}</strong>{!pack.inStock && inStock(product) && " sold out"}</span>
                  ))}
                </p>
                {checks.get(product.id)!.map((line) => (
                  <p key={line} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-terracotta"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> <span className="min-w-0 [overflow-wrap:anywhere]">{line}</span></p>
                ))}
              </div>
              <label className="relative z-10 flex shrink-0 cursor-pointer flex-col items-center gap-1.5 p-2 text-sm text-muted-foreground">
                <Switch checked={inStock(product)} disabled={product.variants.length === 0} onCheckedChange={(on) => switchStock(product, on)} aria-label={`${product.name} in stock`} />
                {inStock(product) ? "In stock" : "Sold out"}
              </label>
              <ChevronRight className="hidden size-5 shrink-0 text-earth sm:block" aria-hidden="true" />
            </li>
          ))}
        </ul>
      )}

      {question}
      <ProductForm product={open} meant={meant} onClose={() => setOpen(null)} onSaved={load} />
    </div>
  );
}
