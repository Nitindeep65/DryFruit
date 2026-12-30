import type { Product } from "./data";

/** What shoppers type for a product, besides its English name. */
const OTHER_NAMES: Record<string, string> = {
  almond: "badam mamra giri",
  walnut: "akhrot giri",
  cashew: "kaju",
  apricot: "khurmani khubani jardalu",
  date: "khajur khajoor",
  cherr: "cherry gilas",
  shilajit: "silajit salajeet",
  honey: "shahad shehad madh",
  gift: "hamper box diwali eid wedding",
};

function textOf(product: Product) {
  const base = `${product.name} ${product.slug} ${product.category} ${product.tags.join(" ")}`.toLowerCase();
  const more = Object.entries(OTHER_NAMES).filter(([word]) => base.includes(word)).map(([, names]) => names);
  return `${base} ${more.join(" ")}`;
}

/** Products that hold every typed word. "almonds" also finds "almond". */
export function searchProducts(products: Product[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean).map((word) => word.replace(/(?<=\w{3})s$/, ""));
  if (words.length === 0) return products;
  return products.filter((product) => {
    const text = textOf(product);
    return words.every((word) => text.includes(word));
  });
}

export const popularSearches = ["Akhrot", "Badam", "Kaju", "Khajur", "Honey"];
