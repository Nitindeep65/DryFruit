"use client";

import { useFestival } from "@/components/festival/use-festival";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The main button in the head of a page. On the dark colour of a festival it is light, as in the banner: the shop's orange would sink into the red of Diwali. */
export function HeadButton({ className, ...props }: React.ComponentProps<"a">) {
  const festival = useFestival();
  return <a {...props} className={cn(buttonVariants({ variant: festival?.dark ? "light" : "cta", size: "xl" }), className)} />;
}
