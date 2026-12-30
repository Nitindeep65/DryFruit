import type { BlogPost, Recipe } from "@/lib/blog";
import { SHOP } from "@/lib/shop-facts";

/** Amounts and steps together, to cook from. */
export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const facts = [["Makes", recipe.makes], ["Getting ready", `${recipe.prepMinutes} min`], ["Cooking", `${recipe.cookMinutes} min`]];
  return (
    <section aria-label="Recipe" className="mt-8 rounded-xl border border-border bg-card p-4 sm:p-6">
      <dl className="flex flex-wrap gap-x-8 gap-y-2 border-b border-border pb-4 text-base">
        {facts.map(([name, value]) => <div key={name}><dt className="text-sm text-muted-foreground">{name}</dt><dd className="font-semibold text-walnut">{value}</dd></div>)}
      </dl>
      <div className="grid gap-x-8 gap-y-6 pt-4 sm:grid-cols-[2fr_3fr]">
        <div>
          <h2 className="font-heading text-2xl text-walnut">You need</h2>
          <ul className="mt-2 divide-y divide-border text-base leading-snug text-[#4A3A26]">
            {recipe.ingredients.map((item) => <li key={item} className="py-2.5">{item}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-heading text-2xl text-walnut">Steps</h2>
          <ol className="mt-2 space-y-3 text-base leading-relaxed text-[#4A3A26]">
            {recipe.steps.map(({ name, text }, index) => (
              <li key={name} className="flex gap-3">
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-walnut text-sm font-semibold text-white">{index + 1}</span>
                <p><span className="font-semibold text-walnut">{name}.</span> {text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

const minutes = (count: number) => `PT${count}M`;

export function recipeData(post: BlogPost) {
  const recipe = post.recipe!;
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: post.title,
    description: post.description,
    image: `${SHOP.url}${post.picture.src}`,
    author: { "@type": "Organization", name: SHOP.name, url: SHOP.url },
    datePublished: post.published,
    recipeYield: recipe.makes,
    prepTime: minutes(recipe.prepMinutes),
    cookTime: minutes(recipe.cookMinutes),
    totalTime: minutes(recipe.prepMinutes + recipe.cookMinutes),
    recipeCuisine: "Kashmiri",
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.steps.map(({ name, text }) => ({ "@type": "HowToStep", name, text })),
  };
}
