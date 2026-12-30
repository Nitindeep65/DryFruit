/**
 * One article is one file in lib/blog/posts. The blog pages, the home page, the
 * sitemap and the data for search engines are all made from it.
 *
 * Text may hold [links](/shop) and **bold** words. Nothing else is formatted.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "table"; caption: string; head: string[]; rows: string[][] }
  | { type: "note"; title: string; text: string }
  | { type: "picture"; src: string; alt: string; caption?: string }
  /** Product cards, by the product's slug. A slug the shop no longer sells is left out. */
  | { type: "products"; slugs: string[] };

export interface Source {
  title: string;
  publisher: string;
  url: string;
  /** The day it was read, as 2026-12-30. */
  read: string;
}

/** For an article that is a recipe. It is shown as a card and given to search engines as a recipe. */
export interface Recipe {
  /** "4 small cups" */
  makes: string;
  prepMinutes: number;
  cookMinutes: number;
  ingredients: string[];
  steps: { name: string; text: string }[];
}

export interface BlogPost {
  slug: string;
  /** The reader's question or the plain subject, up to about 60 letters. */
  title: string;
  /** One or two sentences for the search result, up to about 155 letters. */
  description: string;
  /** The day it goes online, which can lie ahead, and the day of the last real change, as 2026-12-30. */
  published: string;
  updated: string;
  topic: "Buying guides" | "Gifting" | "Storing and cooking" | "Festivals" | "Origins";
  /** A picture of ours in /public, at least 1200 px wide. */
  picture: { src: string; alt: string };
  /** The whole answer in two or three sentences. It stands at the top of the article. */
  answer: string;
  body: Block[];
  recipe?: Recipe;
  /** Questions a reader still has. They are shown on the page and must not repeat the body. */
  questions?: { question: string; answer: string }[];
  /** Every number and every outside fact in the text has its source here. */
  sources: Source[];
  /** Slugs of one to three articles to read next. */
  related: string[];
  /** "draft" keeps an article off the site until the owner has read it. "published": online from the day above. */
  status: "draft" | "published";
}
