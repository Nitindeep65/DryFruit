import { packSize } from "@/lib/format";
import { orderTotals } from "@/lib/pricing";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP, SHOP_GROUPS } from "@/lib/shop-facts";
import { absolute, packUrl } from "@/lib/structured-data";
import { line, xmlAnswer } from "@/lib/xml";

// Not "force-static": then a short database fault during a build would stop the whole build.
export const revalidate = 3600;

/** Google's own numbers for what a product is: "Nuts & Seeds", "Dried Fruits" and "Honey". */
const KIND: [word: RegExp, number: number][] = [[/honey/, 4947], [/almond|walnut|cashew|pistach/, 433], [/date|apricot|cherr|fig|raisin/, 1755]];

const money = (rupees: number) => `${rupees.toFixed(2)} INR`;

/**
 * The product list for Google Merchant Center, which shows products free of charge in Google
 * Shopping. One entry per pack, always with the price of the shop. Only products with an uploaded
 * photo are in it: Google does not accept drawings in place of the product.
 */
export async function GET() {
  const [stored, rules] = await Promise.all([productsForKeptPage({ limit: 200 }), rulesForKeptPage()]);
  const items = stored.flatMap((entry) => {
    const product = convertDBProduct(entry);
    if (/shilajit/.test(product.slug)) return []; // a supplement, which Google treats more strictly
    const photos = product.images.filter((image) => !image.startsWith("/products/"));
    if (photos.length === 0) return [];
    const kind = KIND.find(([word]) => word.test(product.slug))?.[1];
    return product.variants.filter(({ price }) => price > 0).map((pack) => {
      const before = pack.compareAtPrice && pack.compareAtPrice > pack.price ? pack.compareAtPrice : null;
      return [
        "<item>",
        line("g:id", pack.sku),
        line("g:item_group_id", product.variants.length > 1 ? product.slug : null),
        line("g:title", `${product.name}, ${packSize(pack)}`.slice(0, 150)),
        line("g:description", (product.description || product.shortDescription || product.name).slice(0, 5000)),
        line("g:link", packUrl(product, pack)),
        line("g:canonical_link", `${SHOP.url}/product/${product.slug}`),
        line("g:image_link", absolute(photos[0])),
        ...photos.slice(1, 11).map((photo) => line("g:additional_image_link", absolute(photo))),
        line("g:availability", pack.inStock ? "in_stock" : "out_of_stock"),
        line("g:price", money(before ?? pack.price)),
        line("g:sale_price", before && money(pack.price)),
        line("g:condition", "new"),
        line("g:brand", SHOP.name),
        line("g:identifier_exists", "no"),
        line("g:size", packSize(pack)),
        line("g:unit_pricing_measure", `${pack.weight}${pack.weightUnit}`),
        line("g:unit_pricing_base_measure", "100g"),
        line("g:google_product_category", kind),
        line("g:product_type", SHOP_GROUPS.find(({ category }) => category === product.category)?.label),
        `<g:shipping>${line("g:country", "IN")}${line("g:price", money(orderTotals({ subtotal: pack.price }, rules).shippingFee))}</g:shipping>`,
        "</item>",
      ].filter(Boolean).join("\n");
    });
  });
  return xmlAnswer(`<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
${line("title", SHOP.name)}
${line("link", SHOP.url)}
${line("description", "Nuts and dried fruits from Kashmir and beyond")}
${items.join("\n")}
</channel>
</rss>`);
}
