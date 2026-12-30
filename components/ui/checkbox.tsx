import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * Real inputs, so labels, forms, keys and screen readers work by themselves. The browser's
 * drawing is switched off (`appearance-none`) and ours takes its place.
 */
const box =
  "peer block size-full cursor-[inherit] appearance-none border-2 border-earth bg-card transition-colors outline-none checked:border-walnut focus-visible:ring-3 focus-visible:ring-ring/50 disabled:border-dashed disabled:opacity-60 aria-invalid:border-destructive"

/** A tick box. Give it a label: put it inside one, or pass `aria-label`. */
export function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <span className={cn("relative inline-grid size-6 shrink-0 cursor-pointer", className)}>
      <input type="checkbox" className={cn(box, "rounded-md checked:bg-walnut")} {...props} />
      <Check className="pointer-events-none invisible absolute inset-0 m-auto size-[70%] text-cream peer-checked:visible" strokeWidth={3} aria-hidden="true" />
    </span>
  )
}

/** One of several answers. Radios with the same `name` belong together. */
export function Radio({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <span className={cn("relative inline-grid size-6 shrink-0 cursor-pointer", className)}>
      <input type="radio" className={cn(box, "rounded-full")} {...props} />
      <span className="pointer-events-none invisible absolute inset-0 m-auto size-1/2 rounded-full bg-walnut peer-checked:visible" aria-hidden="true" />
    </span>
  )
}
