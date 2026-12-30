import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/site/section";
import { getPosts, topics } from "@/lib/blog";
import { productsForKeptPage } from "@/lib/refresh-pages";
import { SHOP, SHOP_GROUPS } from "@/lib/shop-facts";

export const metadata: Metadata = {
  title: "Site map: every page of the shop",
  description: "All pages of ValleyNuts in one list: products by group, articles by subject, delivery, returns, help and your orders.",
  alternates: { canonical: `${SHOP.url}/sitemap` },
};

interface Group { title: string; links: { href: string; label: string }[] }

export default async function SitemapPage() {
  const products = await productsForKeptPage({ limit: 200 });
  const inGroup = (category: string) => products.filter((product) => product.category === category).map(({ slug, name }) => ({ href: `/product/${slug}`, label: name }));
  const known: string[] = SHOP_GROUPS.map(({ category }) => category);
  const rest = products.filter(({ category }) => !known.includes(category)).map(({ slug, name }) => ({ href: `/product/${slug}`, label: name }));

  const sections: { title: string; groups: Group[] }[] = [
    {
      title: "Shop",
      groups: [
        { title: "Start here", links: [{ href: "/", label: "Home" }, { href: "/shop", label: "All products" }, { href: "/gifting", label: "Gifts and gift boxes" }, { href: "/dry-fruit-calculator", label: "Dry fruit calculator: how much for your guests" }] },
        ...SHOP_GROUPS.map((group) => ({ title: group.label, links: [{ href: group.page, label: `All ${group.label.toLowerCase()}, compared` }, ...inGroup(group.category)] })).filter(({ links }) => links.length > 1),
        ...(rest.length > 0 ? [{ title: "Gift boxes and more", links: rest }] : []),
      ],
    },
    {
      title: "Articles",
      groups: topics.flatMap((topic) => {
        const links = getPosts().filter((post) => post.topic === topic).map(({ slug, title }) => ({ href: `/blog/${slug}`, label: title }));
        return links.length > 0 ? [{ title: topic, links }] : [];
      }),
    },
    {
      title: "Help and about us",
      groups: [
        { title: "Your order", links: [{ href: "/track", label: "Track an order" }, { href: "/account", label: "Your account and orders" }, { href: "/terms#shipping", label: "Delivery" }, { href: "/terms#returns", label: "Returns and refunds" }, { href: "/support", label: "Help and contact" }] },
        { title: "About", links: [{ href: "/why-us", label: "Our story and where things come from" }, { href: "/nutrition", label: "Nutrition guide" }, { href: "/blog", label: "Blog" }] },
        { title: "Rules", links: [{ href: "/terms", label: "Terms" }, { href: "/terms#privacy", label: "Privacy" }] },
      ],
    },
  ];

  return (
    <>
      <PageHeader title="Site map" text="Every page of the shop in one list." trail={[{ label: "Site map" }]} />
      <Container className="space-y-12 py-10 sm:py-14">
        {sections.filter(({ groups }) => groups.length > 0).map((section) => (
          <section key={section.title} aria-labelledby={`map-${section.title}`}>
            <h2 id={`map-${section.title}`} className="font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">{section.title}</h2>
            <div className="mt-5 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {section.groups.map((group) => (
                <div key={group.title} className="border-t border-border pt-4">
                  <h3 className="text-lg font-semibold text-walnut">{group.title}</h3>
                  <ul className="mt-1">
                    {group.links.map(({ href, label }) => <li key={href}><Link href={href} className="inline-flex min-h-11 items-center py-1.5 text-base leading-snug text-terracotta underline-offset-4 hover:underline">{label}</Link></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
