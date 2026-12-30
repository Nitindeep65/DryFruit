import type { Category, Product } from "@/lib/data";
import { enquiryLink, type ShopRules } from "@/lib/shop-rules";

const DRY = "Keep the pack closed, in a cool and dry place. In warm weather the fridge keeps it fresh for longer.";
const JAR = "Keep the jar closed, at room temperature and out of the sun.";
const STORAGE: Partial<Record<Category, string>> = { mixes: JAR, "nut-butters": JAR };

/** Everything about the product in plain text: all of it is on the page, nothing to open. */
export function DetailSections({ product, rules }: { product: Product; rules: ShopRules }) {
  const { nutritionFacts: facts, allergens, ingredients } = product;
  const serving = facts.servingSize.replace(/(\d)\s*([a-z])/i, "$1 $2");
  const nutrition = [
    ["Energy", `${facts.calories} kcal`],
    ["Protein", `${facts.protein} g`],
    ["Fat", `${facts.fats} g`],
    ["Carbohydrate", `${facts.carbs} g`],
    ["Fibre", `${facts.fiber} g`],
  ];
  // All zero means nobody has filled them in.
  const hasNutrition = [facts.calories, facts.protein, facts.fats, facts.carbs, facts.fiber].some((value) => value > 0);

  const rows: [string, React.ReactNode][] = [
    ["Origin", product.origin],
    ["Ingredients", ingredients.join(", ")],
    ["Allergens", allergens.length > 0 ? (
      <strong key="allergens" className="font-semibold">Contains {allergens.join(", ").toLowerCase()}</strong>
    ) : (
      <span key="allergens">
        None listed. If you have an allergy,{" "}
        <a href={enquiryLink(rules, `Allergens in ${product.name}`, `Hello, I have a question about allergens in ${product.name}.`)} className="font-semibold text-terracotta underline underline-offset-4">ask us first</a>.
      </span>
    )],
    ["Storage", STORAGE[product.category] ?? DRY],
  ];

  return (
    <div className="min-w-0 space-y-8 md:col-start-1 lg:mt-4 lg:space-y-10">
      {(product.shortDescription || product.description) && (
        <section aria-labelledby="about">
          <h2 id="about" className="font-heading text-2xl text-walnut sm:text-[1.75rem]">About this product</h2>
          {product.shortDescription && <p className="mt-3 max-w-prose text-lg leading-relaxed text-walnut">{product.shortDescription}</p>}
          {product.description && <p className="mt-3 max-w-prose text-base leading-relaxed text-muted-foreground">{product.description}</p>}
        </section>
      )}

      <section aria-labelledby="facts">
        <h2 id="facts" className="font-heading text-2xl text-walnut sm:text-[1.75rem]">Good to know</h2>
        <dl className="mt-3 divide-y divide-border border-y border-border text-base">
          {rows.filter(([, value]) => value).map(([term, value]) => (
            <div key={term} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 py-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="leading-relaxed text-walnut">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {hasNutrition && (
        <section aria-labelledby="nutrition">
          <h2 id="nutrition" className="font-heading text-2xl text-walnut sm:text-[1.75rem]">Nutrition</h2>
          <p className="mt-1 text-base text-muted-foreground">Per serving of {serving}</p>
          {/* A list on phones, five columns from tablets up. */}
          <dl className="mt-3 rounded-xl bg-sand px-4 py-1.5 max-sm:divide-y max-sm:divide-walnut/10 sm:grid sm:grid-cols-5 sm:gap-2 sm:px-5 sm:py-4">
            {nutrition.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-2.5 sm:flex-col-reverse sm:justify-end sm:gap-0.5 sm:py-0">
                <dt className="text-base text-muted-foreground sm:text-sm">{label}</dt>
                <dd className="text-base font-semibold tabular-nums text-walnut sm:text-xl">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
