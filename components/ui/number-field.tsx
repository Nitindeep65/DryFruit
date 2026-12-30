"use client"

import * as React from "react"
import { Minus, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

/**
 * A field for a whole number, without the browser's arrows and without the mouse wheel changing a price.
 * With `min` and `max` it gets a minus and a plus. `onValueChange` receives the text: digits, and a point if one was typed.
 */
export function NumberField({ value, onValueChange, min, max, className, onBlur, ...input }: Omit<React.ComponentProps<"input">, "type" | "value" | "min" | "max" | "onChange"> & {
  value: string | number
  onValueChange: (text: string) => void
  min?: number
  max?: number
}) {
  // While typing, the text stays as it is, even if the page understood only a part of it, such as 49 from "49.".
  const [typing, setTyping] = React.useState<string | null>(null)
  const known = Number.isNaN(value) ? "" : String(value)

  const field = (
    <Input
      inputMode="numeric"
      autoComplete="off"
      {...input}
      value={typing ?? known}
      onChange={(event) => {
        // "₹1,299" becomes "1299". The point stays, or 299.50 would turn into 29950.
        const text = event.target.value.replace(/[^\d.]/g, "")
        setTyping(text)
        onValueChange(text)
      }}
      onBlur={(event) => {
        setTyping(null)
        onBlur?.(event)
      }}
      className={cn("tabular-nums", className)}
    />
  )
  if (min === undefined || max === undefined) return field

  const step = (by: number) => {
    setTyping(null)
    onValueChange(String(Math.max(min, Math.min(max, (Number(known) || min - by) + by))))
  }
  const button = "grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-walnut/25 text-walnut transition-colors outline-none hover:bg-walnut/5 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-35 pointer-coarse:size-11 [&_svg]:size-4"
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" className={button} aria-label="One less" disabled={Number(known) <= min} onClick={() => step(-1)}><Minus /></button>
      <div className="w-14 [&_input]:text-center">{field}</div>
      <button type="button" className={button} aria-label="One more" disabled={Number(known) >= max} onClick={() => step(1)}><Plus /></button>
    </div>
  )
}
