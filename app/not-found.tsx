import type { Metadata } from "next";
import WebsiteLayout from "./(website)/layout";
import { NotFoundMessage } from "@/components/site/not-found-message";

export const metadata: Metadata = { title: "Page not found" };

/** For addresses that match no page at all. These are drawn outside the shop's layout, so it is added here. */
export default function NotFound() {
  return <WebsiteLayout><NotFoundMessage /></WebsiteLayout>;
}
