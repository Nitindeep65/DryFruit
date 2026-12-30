import type { Block, BlogPost } from "./types";
import { posts as allPosts } from "./posts";

export type { Block, BlogPost, Recipe, Source } from "./types";

/** The subjects of the blog, in the order of the page. */
export const topics: BlogPost["topic"][] = ["Buying guides", "Storing and cooking", "Festivals", "Gifting", "Origins"];

/** Drafts show while working on the site, never on the live one. */
const visible = (post: BlogPost) => post.status === "published" || process.env.NODE_ENV === "development";

/** Newest first. */
export const posts = allPosts.filter(visible).sort((a, b) => b.published.localeCompare(a.published));

export const findPost = (slug: string) => posts.find((post) => post.slug === slug);

const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");

function textOf(block: Block): string {
  switch (block.type) {
    case "list": return block.items.join(" ");
    case "table": return [block.caption, ...block.head, ...block.rows.flat()].join(" ");
    case "note": return `${block.title} ${block.text}`;
    case "picture": return block.caption ?? "";
    case "products": return "";
    default: return block.text;
  }
}

export function readingMinutes(post: BlogPost) {
  const words = plain([post.answer, ...post.body.map(textOf), ...(post.questions ?? []).flatMap((q) => [q.question, q.answer])].join(" "));
  return Math.max(1, Math.round(words.split(/\s+/).length / 220));
}

/** 30 December 2026 */
export const longDate = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The address of a heading on its page. */
export const headingId = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
