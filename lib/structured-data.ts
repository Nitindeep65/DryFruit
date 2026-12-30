import type { Product, ProductVariant } from "./data";
import { packId, packSize } from "./format";
import { orderTotals } from "./pricing";
import { SHOP } from "./shop-facts";
import type { ShopRules } from "./shop-rules";

export const absolute = (address: string) => new URL(address, SHOP.url).href;

/** The page of one pack: it opens with that pack chosen. */
export const packUrl = (product: Pick<Product, "slug">, pack: ProductVariant) => `${SHOP.url}/product/${product.slug}?pack=${packId(pack)}`;

/** The rule on the terms page, section 7. */
const returns = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "IN",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 7,
  merchantReturnLink: `${SHOP.url}/terms#returns`,
};

const days = (minValue: number, maxValue: number) => ({ "@type": "QuantitativeValue", minValue, maxValue, unitCode: "DAY" });

/** What delivery costs when only this pack is bought. Packing (a day or two) and travel together are the days that the shop names. */
const shipping = (price: number, rules: ShopRules) => ({
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: orderTotals({ subtotal: price }, rules).shippingFee, currency: "INR" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
  deliveryTime: { "@type": "ShippingDeliveryTime", handlingTime: days(1, Math.min(2, rules.daysUntil)), transitTime: days(rules.daysFrom - 1, rules.daysUntil - Math.min(2, rules.daysUntil)) },
});

const offer = (product: Product, pack: ProductVariant, rules: ShopRules) => ({
  "@type": "Offer",
  price: pack.price,
  priceCurrency: "INR",
  availability: `https://schema.org/${pack.inStock ? "InStock" : "OutOfStock"}`,
  itemCondition: "https://schema.org/NewCondition",
  url: packUrl(product, pack),
  seller: { "@id": `${SHOP.url}/#shop` },
  shippingDetails: shipping(pack.price, rules),
  hasMerchantReturnPolicy: returns,
});

/** One product, or with several pack sizes a group of them, as Google describes it for shops. */
export function productData(product: Product, rules: ShopRules) {
  const shared = {
    description: product.description || product.shortDescription,
    image: product.images.length > 0 ? product.images.map(absolute) : undefined,
    brand: { "@type": "Brand", name: SHOP.name },
    ...(product.origin && { additionalProperty: { "@type": "PropertyValue", name: "Origin", value: product.origin } }),
  };
  const packs = product.variants.map((pack) => ({
    "@type": "Product",
    name: `${product.name}, ${packSize(pack)}`,
    sku: pack.sku,
    size: packSize(pack),
    image: shared.image,
    description: shared.description,
    offers: offer(product, pack, rules),
  }));
  const page = { "@context": "https://schema.org", url: `${SHOP.url}/product/${product.slug}` };
  return packs.length === 1
    ? { ...page, ...shared, ...packs[0], name: product.name }
    : { ...page, "@type": "ProductGroup", ...shared, name: product.name, productGroupID: product.slug, variesBy: ["https://schema.org/size"], hasVariant: packs };
}

/** A list of pages, such as the products of a group or the articles of the blog. */
export const listData = (paths: string[]) => ({
  "@type": "ItemList",
  numberOfItems: paths.length,
  itemListElement: paths.map((path, index) => ({ "@type": "ListItem", position: index + 1, url: absolute(path) })),
});
