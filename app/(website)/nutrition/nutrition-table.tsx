import Link from "next/link";
import type { Product } from "@/lib/data";

const columns = [
  { key: "calories", label: "Energy", unit: "kcal" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "fats", label: "Fat", unit: "g" },
  { key: "carbs", label: "Carbs", unit: "g" },
  { key: "fiber", label: "Fibre", unit: "g" },
] as const;

/** "30g" → "30 g" */
const serving = (size: string) => size.replace(/^(\d+)\s*([a-z]+)$/i, "$1 $2");

/**
 * One table. On phones each product becomes a block with its five figures side
 * by side, so nothing scrolls sideways. A table drawn as blocks loses its meaning
 * for some screen readers, and the roles give it back.
 */
export function NutritionTable({ products }: { products: Product[] }) {
  return (
    <table role="table" className="block w-full text-base text-walnut md:table">
      <caption className="sr-only">Nutrition in one serving of each product</caption>
      <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
        <tr role="row" className="border-b border-walnut/20 text-sm text-muted-foreground">
          <th role="columnheader" scope="col" className="py-3 pr-4 text-left font-medium">Product</th>
          <th role="columnheader" scope="col" className="px-3 py-3 text-right font-medium">Serving</th>
          {columns.map((column) => (
            <th key={column.key} role="columnheader" scope="col" className="px-3 py-3 text-right font-medium last:pr-0">{column.label}</th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block border-t border-walnut/20 md:table-row-group md:border-0">
        {products.map((product) => (
          <tr key={product.id} role="row" className="grid grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-x-1 border-b border-walnut/20 py-4 md:table-row md:py-0">
            <th role="rowheader" scope="row" className="col-span-4 text-left font-semibold leading-snug md:py-1 md:pr-4">
              <Link href={`/product/${product.slug}`} className="inline-flex min-h-6 items-center underline-offset-4 hover:underline md:min-h-11">{product.name}</Link>
            </th>
            <td role="cell" className="whitespace-nowrap text-right text-sm leading-6 text-muted-foreground md:px-3 md:text-base">
              <span aria-hidden="true" className="md:hidden">per </span>{serving(product.nutritionFacts.servingSize)}
            </td>
            {columns.map((column) => (
              <td key={column.key} role="cell" className="mt-2 tabular-nums md:mt-0 md:px-3 md:text-right md:last:pr-0">
                <span aria-hidden="true" className="block text-xs text-muted-foreground md:hidden">{column.label}</span>
                <span className="whitespace-nowrap font-semibold md:font-normal">
                  {product.nutritionFacts[column.key]}<span className="text-sm font-normal text-muted-foreground"> {column.unit}</span>
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
