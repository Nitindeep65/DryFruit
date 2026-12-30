"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { groupIcons, AlmondIcon } from "./icons";

/** A product picture that fills its box. Without one, or when it does not load, a drawing takes its place. */
export function ProductImage({
  src, alt, category, sizes, className, preload,
}: {
  src?: string;
  alt: string;
  category: string;
  sizes: string;
  className?: string;
  preload?: boolean;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) {
    const Drawing = groupIcons[category] ?? AlmondIcon;
    return (
      <span role="img" aria-label={alt} className="absolute inset-0 grid place-items-center bg-sand text-earth">
        <Drawing className="h-2/5 max-h-24 w-2/5 max-w-24" strokeWidth={0.8} />
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      className={cn("object-cover", className)}
      onError={() => setFailed(src)}
    />
  );
}
