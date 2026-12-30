import type { Metadata } from "next";
import { posts } from "@/lib/blog";
import { SHOP } from "@/lib/shop-facts";
import { PostCard } from "@/components/blog/post-card";
import { Container, PageHeader } from "@/components/site/section";

export const metadata: Metadata = {
  title: "Blog: buying, gifting and storing dry fruits",
  description:
    "Plain answers about walnuts, almonds, dates and other dry fruits in India: how to choose, how much to buy, where they come from and how to store them.",
  alternates: { canonical: `${SHOP.url}/blog` },
};

export default function BlogPage() {
  return (
    <>
      <PageHeader
        title="Good to know about dry fruits"
        text="Short answers to what people ask before they buy, gift or store them. Every fact has its source."
        trail={[{ label: "Blog" }]}
        pictures={["/products/walnuts.jpg", "/products/dates.jpg"]}
      />
      <Container className="py-10 sm:py-14">
        {posts.length === 0 && <p className="text-base text-muted-foreground">The first articles are being written.</p>}
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => <li key={post.slug} className="reveal"><PostCard post={post} as="h2" /></li>)}
        </ul>
      </Container>
    </>
  );
}
