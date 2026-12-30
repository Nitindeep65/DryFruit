import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/blog/post-card";
import { Container, PageHeader, Section, SectionHeading } from "@/components/site/section";
import { JsonLd } from "@/components/site/json-ld";
import { findPost } from "@/lib/blog";
import { foodsForBowls } from "@/lib/bowl-foods";
import { amount, gramsFor, PLANS } from "@/lib/how-much";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";
import { Calculator } from "./calculator";

const url = `${SHOP.url}/dry-fruit-calculator`;
const title = "Dry fruit calculator: how much for your guests?";
const description = "How much dry fruit do 10, 50 or 200 people need? Set the number of people and the occasion, and see the kilos and the packs that cost least.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", locale: "en_IN", siteName: SHOP.name, title, description, url, images: [{ url: "/og-image.jpg", width: 1200, height: 630 }] },
};

const plan = (id: (typeof PLANS)[number]["id"]) => PLANS.find((each) => each.id === id)!;
const columns = [
  { head: "At home", note: "30 g each", plan: plan("evening") },
  { head: "Wedding bowls", note: "20 g each, 10% spare", plan: plan("wedding") },
  { head: "Small gifts", note: "100 g each, 10% spare", plan: plan("gifts") },
];
const GUESTS = [10, 25, 50, 100, 200, 500, 1000];

/** An article is linked only from its day on. Before that its words stand there as plain text. */
function ToPost({ slug, children }: { slug: string; children: React.ReactNode }) {
  if (!findPost(slug)) return <>{children}</>;
  return <Link href={`/blog/${slug}`} className="font-medium text-terracotta underline underline-offset-4">{children}</Link>;
}

const portions = [
  { title: "A handful: 30 g", text: <>What one person eats with tea or in the evening: about 25 almonds or 15 walnut halves. We counted the <ToPost slug="pieces-in-100-g-of-dry-fruits">pieces in 100 g</ToPost>.</> },
  { title: "A bowl at a wedding: 20 g", text: <>A small handful, because there is other food. Add 10% for refills and extra guests, and work out each function on its own. More in <ToPost slug="dry-fruits-per-wedding-guest">dry fruits per wedding guest</ToPost>.</> },
  { title: "A small gift pack: 100 g", text: <>Enough to share at home. For a box to a whole family take 250 g and count households, not people. We also <Link href="/gifting" className="font-medium text-terracotta underline underline-offset-4">put gift boxes together</Link>.</> },
  { title: "Every day: 30 g", text: <>A 250 g pack is about 8 handfuls. Buy what you finish in two or three months, and see how to <ToPost slug="store-dry-fruits-in-summer">store dry fruits in summer</ToPost>.</> },
];

const questions = [
  { question: "How much dry fruit do I need for 100 guests?", answer: `For bowls on the table ${amount(gramsFor(100, plan("wedding")))}: 20 g for each guest and 10% spare. For a small pack of 100 g for each guest, ${amount(gramsFor(100, plan("gifts")))}.` },
  { question: "How much for 50 people at home?", answer: `${amount(gramsFor(50, plan("evening")))}, if everyone eats a handful of about 30 g. If there is dinner too, 20 g each is enough, so 1 kg.` },
  { question: "How many kinds should I mix?", answer: "Two or three for a small table, three or four for a function. With more kinds you often open packs that are not finished." },
  { question: "Do children count?", answer: "Count two children as one adult. Whole nuts are not for children under five, because they can choke on them." },
];

export default async function CalculatorPage() {
  const products = (await productsForKeptPage({ limit: 100 })).map(convertDBProduct);
  const articles = ["dry-fruits-per-wedding-guest", "pieces-in-100-g-of-dry-fruits", "which-dates-for-ramadan", "sheer-khurma-dry-fruits-for-eid", "how-to-make-kashmiri-kahwa"].flatMap((slug) => findPost(slug) ?? []).slice(0, 3);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: "Dry fruit calculator", url, description, applicationCategory: "LifestyleApplication", operatingSystem: "Any", isAccessibleForFree: true, publisher: { "@id": `${SHOP.url}/#shop` } }} />
      <PageHeader title="How much dry fruit do you need?" text="Set the number of people and the occasion. You see the amount and the packs that cost least." trail={[{ label: "Dry fruit calculator" }]} />

      {foodsForBowls(products).length > 0 && <Container className="py-6 sm:py-10 lg:py-14"><Calculator products={products} /></Container>}

      <Section className="pt-6 sm:pt-8 lg:pt-8" aria-labelledby="glance">
        <SectionHeading id="glance" title="Kilos for 10 to 1,000 people" text="For all kinds together. Our rule of thumb, rounded up." />
        <div className="overflow-x-auto">
          <table className="w-full max-w-4xl border-collapse text-left text-[0.9375rem] tabular-nums sm:text-base">
            <thead>
              <tr className="border-b border-walnut/30 align-bottom">
                <th scope="col" className="py-3 pr-3 font-semibold text-walnut">People</th>
                {columns.map(({ head, note }) => <th key={head} scope="col" className="py-3 pr-3 font-semibold leading-snug text-walnut">{head}<span className="block text-sm font-normal text-muted-foreground">{note}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {GUESTS.map((people) => (
                <tr key={people} className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 font-semibold text-walnut">{people.toLocaleString("en-IN")}</th>
                  {columns.map((column) => <td key={column.head} className="py-3 pr-4 text-muted-foreground">{amount(gramsFor(people, column.plan))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <section aria-labelledby="portions" className="bg-sand">
        <Container className="py-10 sm:py-14 lg:py-16">
          <SectionHeading id="portions" title="How we count" />
          <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {portions.map(({ title, text }) => (
              <div key={title} className="border-t border-walnut/15 pt-4">
                <dt className="text-lg font-semibold text-walnut">{title}</dt>
                <dd className="mt-1.5 text-base leading-relaxed text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Section aria-labelledby="questions">
        <SectionHeading id="questions" title="Questions people ask" />
        <dl className="max-w-3xl divide-y divide-border border-y border-border">
          {questions.map(({ question, answer }) => (
            <div key={question} className="py-5">
              <dt className="text-lg font-semibold text-walnut">{question}</dt>
              <dd className="mt-1.5 text-base leading-relaxed text-muted-foreground">{answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {articles.length > 0 && (
        <Section className="border-t border-border" aria-labelledby="read">
          <SectionHeading id="read" title="Read more before you buy" link={{ href: "/blog", label: "All articles" }} />
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{articles.map((post) => <li key={post.slug}><PostCard post={post} /></li>)}</ul>
        </Section>
      )}
    </>
  );
}
