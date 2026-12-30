import type { Category } from "@/lib/data";
import type { DBProduct } from "@/lib/product-conversion";
import { ownPictures } from "@/lib/product-pictures";
import { slugOf } from "@/lib/slug";

/** One pack size as it stands in the form. Prices are in rupees and still text. */
export type PackDraft = { key: string; sku: string; grade: string; weight: string; weightUnit: string; price: string; before: string; inStock: boolean };

export type Draft = {
  name: string;
  category: Category;
  origin: string;
  shortDescription: string;
  description: string;
  pictures: string[];
  labels: string[];
  isBestseller: boolean;
  isNew: boolean;
  packs: PackDraft[];
};

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: "nuts", label: "Nuts" },
  { value: "dried-fruits", label: "Dried fruits" },
  { value: "seeds", label: "Seeds" },
  { value: "mixes", label: "Honey and more" },
  { value: "nut-butters", label: "Nut butters" },
  { value: "gift-boxes", label: "Gift boxes" },
];
export const categoryName = (category: string) => CATEGORIES.find(({ value }) => value === category)?.label ?? category;

let keys = 0;
export const emptyPack = (weight = ""): PackDraft => ({ key: `new-${++keys}`, sku: "", grade: "premium", weight, weightUnit: "g", price: "", before: "", inStock: true });

type Size = { weight: number; weightUnit: string | null };
export const bySize = (a: Size, b: Size) =>
  a.weight * (a.weightUnit === "kg" ? 1000 : 1) - b.weight * (b.weightUnit === "kg" ? 1000 : 1);

export function draftOf(product: DBProduct | null): Draft {
  return {
    name: product?.name ?? "",
    category: (product?.category as Category) ?? "nuts",
    origin: product?.origin ?? "",
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    pictures: ownPictures(product?.images),
    labels: product?.certifications ?? [],
    isBestseller: product?.isBestseller ?? false,
    isNew: product?.isNew ?? false,
    packs: product?.variants.length
      ? [...product.variants].sort(bySize).map((pack) => ({
          key: pack.sku, sku: pack.sku, grade: pack.grade ?? "premium", weight: String(pack.weight), weightUnit: pack.weightUnit ?? "g",
          price: String(pack.price / 100), before: pack.compareAtPrice ? String(pack.compareAtPrice / 100) : "", inStock: pack.inStock ?? false,
        }))
      : [emptyPack("250")],
  };
}

/** For lib/price-check.ts and lib/format.ts. */
export const inNumbers = ({ weight, weightUnit, price }: Pick<PackDraft, "weight" | "weightUnit" | "price">) => ({ weight: Number(weight), weightUnit, price: Number(price) });

/** What is missing or wrong. The keys are the ids of the fields. */
export function findErrors({ name, packs }: Draft): Record<string, string> {
  const errors: Record<string, string> = {};
  const whole = (text: string) => /^\d+$/.test(text);
  if (!name.trim()) errors["product-name"] = "Write the name of the product.";
  else if (!slugOf(name)) errors["product-name"] = "Write it in English letters too, for example “Akhrot (अखरोट)”. The page’s address is made from them.";
  const sizes = new Set<string>();
  for (const { key, weight, weightUnit, price, before } of packs) {
    if (!whole(weight) || Number(weight) < 1) errors[`weight-${key}`] = "Write a whole number, for example 250.";
    else if (sizes.has(`${weight} ${weightUnit}`)) errors[`weight-${key}`] = "This size is in the list twice.";
    sizes.add(`${weight} ${weightUnit}`);
    if (!price) errors[`price-${key}`] = "Write the price in rupees.";
    else if (!whole(price) || Number(price) < 1) errors[`price-${key}`] = "Write whole rupees, for example 299.";
    if (before && !whole(before)) errors[`before-${key}`] = "Write whole rupees, for example 399.";
    else if (before && Number(before) <= Number(price)) errors[`before-${key}`] = "Must be higher than the price. Leave it empty if there is none.";
  }
  return errors;
}

/** A stock code may be used once in the whole shop. */
export const newSku = ({ weight, weightUnit }: PackDraft, slug: string) => `${slug.slice(0, 60)}-${weight}${weightUnit}-${Date.now().toString(36)}`;

/** The packs in the way the shop's API takes them: rupees, smallest first. */
export const packsToSave = (packs: PackDraft[]) =>
  packs
    .map(({ sku, grade, weight, weightUnit, price, before, inStock }) => ({
      sku, grade, weightUnit, inStock, weight: Number(weight), price: Number(price), compareAtPrice: before ? Number(before) : undefined,
    }))
    .sort(bySize);
