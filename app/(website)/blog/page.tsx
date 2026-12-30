import type { Metadata } from "next";
import { getPosts, headingId, topics } from "@/lib/blog";
import { SHOP } from "@/lib/shop-facts";
import { listData } from "@/lib/structured-data";
import { PostCard } from "@/components/blog/post-card";
import { JsonLd } from "@/components/site/json-ld";
import { Container, PageHeader } from "@/components/site/section";

export const metadata: Metadata = {
  title: "Blog: buying, gifting and storing dry fruits",
  description:
    "Plain answers about walnuts, almonds, dates and other dry fruits in India: how to choose, how much to buy, where they come from and how to store them.",
  alternates: { canonical: `${SHOP.url}/blog`, types: { "application/rss+xml": `${SHOP.url}/feeds/blog.xml` } },
};

export default function BlogPage() {
  const posts = getPosts();
  const groups = topics.map((topic) => ({ topic, articles: posts.filter((post) => post.topic === topic) })).filter(({ articles }) => articles.length > 0);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Good to know about dry fruits",
          url: `${SHOP.url}/blog`,
          publisher: { "@id": `${SHOP.url}/#shop` },
          mainEntity: listData(posts.map(({ slug }) => `/blog/${slug}`)),
        }}
      />
      <PageHeader
        title="Good to know about dry fruits"
        text="Short answers to what people ask before they buy, gift or store them. Every fact has its source."
        trail={[{ label: "Blog" }]}
        pictures={["/products/walnuts.jpg", "/products/dates.jpg"]}
      />
      <Container className="py-8 sm:py-12">
        {posts.length === 0 && <p className="text-base text-muted-foreground">The first articles are being written.</p>}
        {groups.length > 1 && (
          <nav aria-label="Subjects" className="flex flex-wrap gap-2.5">
            {groups.map(({ topic, articles }) => (
              <a key={topic} href={`#${headingId(topic)}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-earth/50 bg-card px-4 text-base text-walnut hover:border-walnut">
                {topic} <span className="text-sm text-muted-foreground">{articles.length}</span>
              </a>
            ))}
          </nav>
        )}
        {groups.map(({ topic, articles }) => (
          <section key={topic} aria-labelledby={headingId(topic)} className="mt-10 first:mt-0 sm:mt-14">
            <h2 id={headingId(topic)} className="scroll-mt-24 font-heading text-[1.75rem] leading-tight text-walnut sm:text-4xl">{topic}</h2>
            <ul className="mt-5 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((post) => <li key={post.slug} className="reveal"><PostCard post={post} /></li>)}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
