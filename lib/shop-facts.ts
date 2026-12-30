/**
 * What the shop is. Fees, delivery, email and phone are not here: the owner changes them at
 * /admin/settings, see lib/shop-rules.ts.
 *
 * Only facts the owner has confirmed belong here. See .claude/rules/owner-approval.md.
 */
export const SHOP = {
  name: "ValleyNuts",
  url: "https://www.valleynuts.shop",
  /** The owner has a current ISO, HACCP or GMP certificate. Name it here once we know which. */
  foodSafety: "Packed in a unit with a current food-safety certificate",
  region: "Jammu & Kashmir, India",
} as const;

/** The groups a shopper can browse. `mixes` holds honey and shilajit today. `page` is the group's own page, for search engines and for reading up; /shop?category= is the shop with a filter. */
export const SHOP_GROUPS = [
  { category: "nuts", page: "/shop/nuts", label: "Nuts", note: "Almonds, walnuts, cashews", picture: "/products/group-nuts.jpg" },
  { category: "dried-fruits", page: "/shop/dried-fruits", label: "Dried fruits", note: "Apricots, dates, cherries", picture: "/products/group-fruits.jpg" },
  { category: "mixes", page: "/shop/honey-and-more", label: "Honey & more", note: "Mountain honey, shilajit", picture: "/products/honey.jpg" },
] as const;
