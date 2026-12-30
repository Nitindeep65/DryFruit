// How products and files are read. A mistake here mixes up cart lines or loses orders.
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { registerHooks } from "node:module";
import path from "node:path";
import { after, test } from "node:test";

// The site's files name each other without ".ts", which only its bundler understands.
registerHooks({
  resolve: (name, context, next) => next(/^\.\.?\/[^.]+$/.test(name) ? `${name}.ts` : name, context),
});
const { convertDBProduct } = await import("../lib/product-conversion.ts");
const { toCartItem } = await import("../lib/recommendations.ts");

test("a suggested product is the same cart item as the one from the shop", () => {
  const shop = convertDBProduct({ id: 5, slug: "nuts", name: "Nuts", category: "nuts", variants: [{ id: 12, sku: "N-250", weight: 250, weightUnit: "g", price: 59900, inStock: true }] });
  const { product, variant } = toCartItem({ id: 5, slug: "nuts", name: "Nuts", category: "nuts", variant_id: 12, sku: "N-250", weight: 250, weight_unit: "g", price: 59900 });
  assert.equal(product.id, shop.id);
  for (const key of ["id", "sku", "weight", "weightUnit", "price"]) assert.equal(variant[key], shop.variants[0][key], key);
  assert.equal(variant.price, 599);
});

// The folder is read when the file is loaded, so it is set first.
const folder = await mkdtemp(path.join(tmpdir(), "valleynuts-files-"));
Object.assign(process.env, { FILE_STORE_DIR: folder, NODE_ENV: "production" });
const { readJsonFile, writeJsonFile } = await import("../lib/file-store.ts");
after(() => rm(folder, { recursive: true }));

test("a missing data file starts with its default", async () => {
  assert.deepEqual(await readJsonFile("new.json", { orders: [] }), { orders: [] });
  await writeJsonFile("new.json", { orders: [1] });
  assert.deepEqual(await readJsonFile("new.json", { orders: [] }), { orders: [1] });
  assert.deepEqual(await readdir(folder), ["new.json"], "no drafts are left behind");
});

test("a damaged data file is reported and left alone", async () => {
  const file = path.join(folder, "orders.json");
  await writeFile(file, '{"orders": [1, 2');
  await assert.rejects(readJsonFile("orders.json", { orders: [] }));
  assert.equal(await readFile(file, "utf8"), '{"orders": [1, 2');
});

const { toCsv } = await import("../lib/csv.ts");
test("a table for Excel keeps commas and quotes, and runs no formula a customer typed", () => {
  assert.equal(toCsv([["Name", "Total"], ['Asha "A", Delhi', 449], ["=1+1", -5]]), 'Name,Total\r\n"Asha ""A"", Delhi",449\r\n\'=1+1,-5');
});
