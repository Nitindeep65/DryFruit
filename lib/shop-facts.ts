import { COD_FEE, FREE_SHIPPING_MIN, SHIPPING_FEE } from "./pricing";

/**
 * What the shop tells customers about itself. Pages read it from here, so a
 * fact is changed in one place and nobody writes a claim from memory.
 *
 * Only facts the owner has confirmed belong here. Null means "not confirmed":
 * the pages then leave it out. See .claude/rules/owner-approval.md.
 */
export const SHOP = {
  name: "ValleyNuts",
  url: "https://www.valleynuts.shop",
  email: "valleynuts@valleynuts.shop",
  /** Shown with a call link once the real number is here, for example "+91 90000 00000". */
  phone: null as string | null,
  /** Digits only, with the country code, for wa.me links. */
  whatsapp: null as string | null,
  /** The owner has a current ISO, HACCP or GMP certificate. Name it here once we know which. */
  foodSafety: "Packed in a unit with a current food-safety certificate",
  region: "Jammu & Kashmir, India",
} as const;

export const DELIVERY = {
  free: `Free delivery on orders of ₹${FREE_SHIPPING_MIN} or more`,
  fee: `₹${SHIPPING_FEE} below ₹${FREE_SHIPPING_MIN}`,
  time: "3–7 business days",
  cod: `Cash on delivery for ₹${COD_FEE} extra`,
  returns: "7-day returns",
} as const;

/** The groups a shopper can browse. `mixes` holds honey and shilajit today. `page` is the group's own page, for search engines and for reading up; /shop?category= is the shop with a filter. */
export const SHOP_GROUPS = [
  { category: "nuts", page: "/shop/nuts", label: "Nuts", note: "Almonds, walnuts, cashews", picture: "/products/group-nuts.jpg" },
  { category: "dried-fruits", page: "/shop/dried-fruits", label: "Dried fruits", note: "Apricots, dates, cherries", picture: "/products/group-fruits.jpg" },
  { category: "mixes", page: "/shop/honey-and-more", label: "Honey & more", note: "Mountain honey, shilajit", picture: "/products/honey.jpg" },
] as const;

export function enquiryLink(subject: string, body: string) {
  return `mailto:${SHOP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
