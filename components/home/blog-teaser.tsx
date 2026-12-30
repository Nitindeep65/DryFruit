import { posts } from "@/lib/blog";
import { PostCard } from "@/components/blog/post-card";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "@/components/site/section";

export function BlogTeaser() {
  if (posts.length === 0) return null;
  return (
    <Section>
      <SectionHeading title="Good to know before you buy" link={{ href: "/blog", label: "All articles" }} />
      <ul className="no-scrollbar grid gap-x-6 gap-y-8 max-sm:-mx-4 max-sm:snap-x max-sm:scroll-px-4 max-sm:auto-cols-[78%] max-sm:grid-flow-col max-sm:gap-x-4 max-sm:overflow-x-auto max-sm:px-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, 3).map((post, index) => (
          <li key={post.slug} className={cn("snap-start sm:reveal", index === 2 && "sm:max-lg:hidden")}><PostCard post={post} /></li>
        ))}
      </ul>
    </Section>
  );
}
