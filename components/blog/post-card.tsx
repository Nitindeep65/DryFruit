import Image from "next/image";
import Link from "next/link";
import { longDate, readingMinutes, stageOfPost, type BlogPost } from "@/lib/blog";
import { cn } from "@/lib/utils";

/** `look` is for the landing page: one large card, and small ones with the picture beside the words. */
export function PostCard({ post, as: Heading = "h3", look }: { post: BlogPost; as?: "h2" | "h3"; look?: "large" | "row" }) {
  const row = look === "row", large = look === "large";
  return (
    <article className={cn("group relative", row && "grid grid-cols-[2fr_3fr] items-start gap-x-4 sm:gap-x-6")}>
      <div className={cn("relative overflow-hidden rounded-xl bg-sand", row ? "aspect-square sm:aspect-[4/3]" : large ? "aspect-[3/2] lg:aspect-[16/10]" : "aspect-[3/2]")}>
        <DraftLabel post={post} className="absolute left-2 top-2 z-10" />
        <Image src={post.picture.src} alt="" fill sizes={row ? "(max-width: 1023px) 40vw, 220px" : large ? "(max-width: 1023px) 100vw, 740px" : "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px"} className="object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]" />
      </div>
      <div className={cn(!row && "mt-3", large && "lg:mt-5")}>
      <p className="text-sm text-muted-foreground">{post.topic} · {readingMinutes(post)} min</p>
      <Heading className={cn("mt-1 text-walnut", large ? "max-w-xl font-heading text-2xl leading-tight sm:text-3xl" : "text-lg font-semibold leading-snug", row && "max-sm:text-base max-sm:font-semibold max-sm:leading-snug")}>
        <Link href={`/blog/${post.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</Link>
      </Heading>
      <p className={cn("mt-1.5 line-clamp-3 text-base leading-relaxed text-muted-foreground", large && "max-w-xl", row && "line-clamp-2 max-sm:hidden")}>{post.description}</p>
      </div>
    </article>
  );
}

/** Seen only while working on the site: neither drafts nor what waits for its day are on the live one. */
export function DraftLabel({ post, className }: { post: BlogPost; className?: string }) {
  const stage = stageOfPost(post);
  if (stage === "online") return null;
  return <span className={cn("rounded-md bg-walnut px-2 py-1 text-xs font-semibold text-white", className)}>{stage === "draft" ? "Draft, not live" : `Online from ${longDate(post.published)}`}</span>;
}
