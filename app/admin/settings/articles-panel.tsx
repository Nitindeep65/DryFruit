import { getPosts, longDate, stageOfPost, waitingPosts } from "@/lib/blog";
import { Panel } from "../parts";

/** What the blog does by itself in the next weeks. */
export function ArticlesPanel() {
  const waiting = waitingPosts();
  const online = getPosts().filter((post) => stageOfPost(post) === "online").length;
  return (
    <Panel title="Articles" text={`${online} ${online === 1 ? "is" : "are"} online. ${waiting.length > 0 ? "The next ones come online by themselves on their day:" : "None is waiting for its day."}`}>
      {waiting.length > 0 && (
        <ul className="divide-y divide-border text-base text-walnut">
          {waiting.map(({ slug, title, published }) => (
            <li key={slug} className="grid gap-x-4 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <span className="text-muted-foreground">{longDate(published)}</span> <span>{title}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
