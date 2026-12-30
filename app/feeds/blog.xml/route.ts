import { getPosts } from "@/lib/blog";
import { SHOP } from "@/lib/shop-facts";
import { line, xmlAnswer } from "@/lib/xml";

export const dynamic = "force-static";
/** Once an hour it looks for an article whose day has come. */
export const revalidate = 3600;

const day = (date: string) => new Date(`${date}T00:00:00Z`).toUTCString();

/** The newest articles for feed readers, and for Google and Bing, which look here for new pages. */
export async function GET() {
  const posts = getPosts();
  const items = posts.slice(0, 30).map((post) => {
    const url = `${SHOP.url}/blog/${post.slug}`;
    return `<item>\n${line("title", post.title)}\n${line("link", url)}\n<guid isPermaLink="true">${url}</guid>\n${line("pubDate", day(post.published))}\n${line("category", post.topic)}\n${line("description", post.answer)}\n</item>`;
  });
  const newest = posts.map(({ updated }) => updated).sort().at(-1);
  return xmlAnswer(`<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
${line("title", `${SHOP.name}: good to know about dry fruits`)}
${line("link", `${SHOP.url}/blog`)}
<atom:link href="${SHOP.url}/feeds/blog.xml" rel="self" type="application/rss+xml"/>
${line("description", "Plain answers about choosing, storing and cooking with dry fruits")}
<language>en-IN</language>
${line("lastBuildDate", newest && day(newest))}
${items.join("\n")}
</channel>
</rss>`, "application/rss+xml");
}
