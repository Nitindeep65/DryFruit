"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useFestival } from "./use-festival";

/** The table of the running festival at the right end of a coloured band. Phones keep the space for the page, and never load it. */
export function FestivalPicture({ className }: { className?: string }) {
  const picture = useFestival()?.picture;
  return picture && (
    <div aria-hidden="true" className={cn("absolute inset-y-0 right-0 -z-10 w-[56%] [mask-image:linear-gradient(to_right,transparent,black_40%)]", className)}>
      <Image src={`${picture}-1600.webp`} alt="" fill sizes="56vw" className="object-cover object-[50%_60%]" />
    </div>
  );
}
