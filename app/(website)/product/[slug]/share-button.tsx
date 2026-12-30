"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Opens the phone's own share menu. Where there is none, it copies the link. */
export function ShareButton({ name }: { name: string }) {
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) return await navigator.share({ title: name, url });
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch (error) {
      if ((error as Error).name !== "AbortError") toast.error("The link could not be copied. Copy it from the address bar.");
    }
  };
  return (
    <Button variant="quiet" size="icon-touch" className="-mt-0.5" aria-label="Share this product" onClick={share}>
      <Share2 strokeWidth={1.75} />
    </Button>
  );
}
