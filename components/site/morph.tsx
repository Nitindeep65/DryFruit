import { ViewTransition } from "react";

/**
 * Lets a product picture grow from the list into the product page. Each product may
 * be marked only once per page, so use it for the main list, not for suggestions.
 */
export function Morph({ slug, children }: { slug: string; children: React.ReactNode }) {
  return <ViewTransition name={`product-${slug}`} share="product-picture" default="none">{children}</ViewTransition>;
}
