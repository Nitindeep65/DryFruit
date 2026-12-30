import type { Metadata } from "next";
import { Container, PageHeader, Section, SectionHeading, TextLink } from "@/components/site/section";
import { packSize } from "@/lib/format";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";
import { enquiryLink } from "@/lib/shop-rules";
import { NutritionTable } from "./nutrition-table";

export const metadata: Metadata = {
  title: "Nutrition guide: calories, protein and allergens",
  description: "Calories, protein, fat, carbohydrate and fibre in a serving of our nuts and dried fruits. With allergens, what 30 g looks like and how to store them.",
  alternates: { canonical: `${SHOP.url}/nutrition` },
};

const list = new Intl.ListFormat("en-IN", { type: "conjunction" });

const storing = [
  "Close the pack well, or move the food to an airtight jar.",
  "Keep it cool, dry and out of the sun.",
  "In the hot months, keep nuts in the fridge in a closed jar.",
  "Go by the best-before date on the pack.",
];

export default async function NutritionPage() {
  // Without calories there are no figures to show, as with shilajit, which is not a dry fruit.
  const products = (await productsForKeptPage({ limit: 100 })).map(convertDBProduct).filter((product) => product.nutritionFacts.calories > 0);
  const rules = await rulesForKeptPage();
  const allergens = [...new Set(products.flatMap((product) => product.allergens))];
  const without = products.filter((product) => product.allergens.length === 0);

  return (
    <>
      <PageHeader
        title="Nutrition guide"
        text="What is in one serving, which products contain allergens, what 30 g looks like and how to keep it fresh."
        trail={[{ label: "Nutrition guide" }]}
        pictures={["/products/almonds.jpg", "/products/dates.jpg"]}
      />

      <Section className="py-8 sm:py-12 lg:py-16" aria-labelledby="serving">
        <SectionHeading
          id="serving"
          title="In one serving"
          text="These are typical values. The figures on the label of your pack are the ones that count."
        />
        {products.length > 0 ? <NutritionTable products={products} /> : (
          <p className="text-base text-muted-foreground">There are no figures to show right now. You find them on the label of each pack.</p>
        )}
      </Section>

      <section className="bg-sand" aria-labelledby="allergens">
        <Container className="grid gap-x-14 gap-y-4 py-10 sm:py-14 lg:grid-cols-[2fr_3fr]">
          <h2 id="allergens" className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">Allergens</h2>
          <div className="max-w-2xl space-y-3 text-base leading-relaxed text-walnut">
            {allergens.map((allergen) => (
              <p key={allergen}>
                <strong className="font-semibold">Contain {allergen.toLowerCase()}:</strong>{" "}
                {list.format(products.filter((product) => product.allergens.includes(allergen)).map((product) => product.name))}.
              </p>
            ))}
            {without.length > 0 && (
              <p><strong className="font-semibold">No allergen listed:</strong> {list.format(without.map((product) => product.name))}.</p>
            )}
            <p className="text-muted-foreground">
              We also sell tree nuts, so traces are possible in every product. If you have an allergy, read the label and{" "}
              <a href={enquiryLink(rules, "A question about allergens", "Product:\r\nMy question:\r\n")} className="font-semibold text-terracotta underline underline-offset-4">write to us</a>{" "}
              before you order.
            </p>
          </div>
        </Container>
      </section>

      <Section>
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">What 30 g looks like</h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              A small handful: about{" "}
              <a href="https://fdc.nal.usda.gov/food-details/170567/nutrients" className="text-terracotta underline underline-offset-4">25 almonds</a> or{" "}
              <a href="https://fdc.nal.usda.gov/food-details/170187/nutrients" className="text-terracotta underline underline-offset-4">15 walnut halves</a>,
              by the average weights of the US food database. Small kernels need a few more. To be exact, use a kitchen scale.
            </p>
            <table className="mt-5 w-full text-base text-walnut">
              <caption className="sr-only">Servings in a pack</caption>
              <thead>
                <tr className="border-b border-walnut/20 text-left text-sm text-muted-foreground">
                  <th scope="col" className="py-2 font-medium">Pack</th>
                  <th scope="col" className="py-2 text-right font-medium">Handfuls of 30 g</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {[250, 500, 1000].map((weight) => (
                  <tr key={weight} className="border-b border-walnut/20">
                    <th scope="row" className="py-3 text-left font-normal">{packSize({ weight, weightUnit: "g" })}</th>
                    <td className="py-3 text-right font-semibold">about {Math.floor(weight / 30)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h2 className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">How to store it</h2>
            <ul className="mt-3 divide-y divide-walnut/15 text-base leading-relaxed text-walnut">
              {storing.map((tip) => <li key={tip} className="py-3">{tip}</li>)}
            </ul>
            <TextLink href="/shop" className="mt-2">See all products</TextLink>
          </div>
        </div>
      </Section>
    </>
  );
}
