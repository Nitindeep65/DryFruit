import type { Metadata } from "next";

/** Of use only to the person who is on it, so search engines leave it out. The page runs in the browser and cannot say so itself. */
export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
