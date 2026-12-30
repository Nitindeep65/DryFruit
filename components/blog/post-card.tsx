import Image from "next/image";
import Link from "next/link";
import { readingMinutes, type BlogPost } from "@/lib/blog";
import { cn } from "@/lib/utils";

export function PostCard({ post, as: Heading = "h3" }: { post: BlogPost; as?: "h2" | "h3" }) {
  return (
    <article className="group relative">
      <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-sand">
        {post.status === "draft" && <DraftLabel className="absolute left-2 top-2 z-10" />}
        <Image src={post.picture.src} alt="" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px" className="object-cover transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-[1.02]" />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{post.topic} · {readingMinutes(post)} min</p>
      <Heading className="mt-1 text-lg font-semibold leading-snug text-walnut">
        <Link href={`/blog/${post.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</Link>
      </Heading>
      <p className="mt-1.5 line-clamp-3 text-base leading-relaxed text-muted-foreground">{post.description}</p>
    </article>
  );
}

/** Seen only while working on the site: drafts are not on the live one. */
export function DraftLabel({ className }: { className?: string }) {
  return <span className={cn("rounded-md bg-walnut px-2 py-1 text-xs font-semibold text-white", className)}>Draft, not live</span>;
}
