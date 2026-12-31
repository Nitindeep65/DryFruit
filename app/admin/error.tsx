"use client";

import { Problem } from "./parts";

/** When a page of the admin area breaks, the menu stays and the owner can go on. */
export default function AdminError({ retry }: { error: Error; retry: () => void }) {
  return <Problem text="This page could not be shown. Your shop still works, and nothing you saved is lost." onRetry={retry} />;
}
