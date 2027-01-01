import type { Viewport } from "next";
import { SiteFrame } from "@/components/site/site-frame";
import { stripOf } from "@/lib/festivals";
import { currentFestival } from "@/lib/persistence/festivals";

/** Pages are kept, so once an hour they look if a festival has begun or ended. The admin's switch works at once. */
export const revalidate = 3600;

/** On phones the bar of the browser takes the colour of the line at the top. */
export async function generateViewport(): Promise<Viewport> {
  const festival = await currentFestival();
  return festival ? { themeColor: stripOf(festival) } : {};
}

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame festival={await currentFestival()}>{children}</SiteFrame>;
}
