import { getPosts } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { PostCard } from "@/components/blog/post-card";
import { Section, SectionHeading } from "@/components/site/section";

/** The newest article large, the next three beside it. */
export function BlogTeaser() {
  const [first, ...others] = getPosts().slice(0, 4);
  if (!first) return null;
  return (
    <Section>
      <SectionHeading big title="Good to know before you buy" link={{ href: "/blog", label: "All articles" }} />
      <div className={cn("grid gap-x-10 gap-y-8 xl:gap-x-14", others.length > 0 && "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]")}>
        <div className="reveal"><PostCard post={first} look="large" /></div>
        {others.length > 0 && (
          <ul className="space-y-6 lg:space-y-8 lg:border-l lg:border-border lg:pl-10 xl:pl-14">
            {others.map((post) => <li key={post.slug} className="reveal"><PostCard post={post} look="row" /></li>)}
          </ul>
        )}
      </div>
    </Section>
  );
}
