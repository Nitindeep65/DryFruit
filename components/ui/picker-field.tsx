"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { X, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"

/** Narrow and very low screens get a sheet from below, because a popup has no room there. */
const SMALL_SCREEN = "(max-width: 39.99rem), (max-height: 30rem)"

/** What a list of choices and a date field have in common. */
export interface PickerProps {
  /** What is being chosen: the title of the sheet and the name of the popup. */
  title: string
  id?: string
  /** Under this name the value is posted with the form. */
  name?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  /** For the admin area: low, with the pale line of its other fields. */
  compact?: boolean
  className?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
}

/** The value is kept here, unless the page keeps it and passes `value`. */
export function usePickedValue(value: string | undefined, defaultValue: string, onValueChange?: (value: string) => void) {
  const [own, setOwn] = React.useState(defaultValue)
  const pick = (next: string) => {
    setOwn(next)
    onValueChange?.(next)
  }
  return [value ?? own, pick] as const
}

/**
 * A button that looks like a field and opens something to choose from: a popup under it,
 * or a sheet on phones. `SelectField` and `DateField` are made with it.
 */
export function PickerField({
  title, id, name, placeholder, disabled, required, compact, className,
  value, text, before, icon: Icon, autoComplete, onFill, opensOnLetter, popupClassName, sheetClassName, children,
  ...aria
}: PickerProps & {
  value: string
  /** The value in words. */
  text?: string
  before?: React.ReactNode
  icon: LucideIcon
  autoComplete?: string
  /** Gets what the browser fills in from a saved address. */
  onFill?: (text: string) => void
  opensOnLetter?: boolean
  popupClassName?: string
  sheetClassName?: string
  /** `letter` is what was typed on the closed field. The element with `data-first-focus` gets the focus. */
  children: (popup: { close: () => void; letter: string }) => React.ReactNode
}) {
  const [{ open, inSheet, letter, times }, setState] = React.useState({ open: false, inSheet: false, letter: "", times: 0 })
  const button = React.useRef<HTMLButtonElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const popupId = React.useId()

  const show = (letter = "") => {
    const inSheet = window.matchMedia(SMALL_SCREEN).matches
    setState((now) => ({ open: true, inSheet, letter, times: now.times + 1 }))
  }
  const close = () => setState((now) => ({ ...now, open: false }))

  // At once, or letters typed while the popup fades out would still land in it.
  React.useLayoutEffect(() => {
    if (!open && popup.current?.contains(document.activeElement)) button.current?.focus({ preventScroll: true })
  }, [open])

  const focus = {
    initialFocus: () => popup.current?.querySelector<HTMLElement>("[data-first-focus]") ?? true,
    // Back to the field, unless a press on something else already moved the focus there.
    finalFocus: () => {
      const now = document.activeElement
      return !now || now === document.body || popup.current?.contains(now) ? button.current : false
    },
  }
  // Each opening starts afresh, also when the last one is still fading out.
  const content = <React.Fragment key={times}>{children({ close, letter })}</React.Fragment>

  return (
    <div className="relative min-w-0">
      {/* Holds the value for the form and lies under the button at full size, or browsers do not fill it in. */}
      <input
        name={name}
        value={value}
        readOnly={!onFill}
        onChange={(event) => onFill?.(event.target.value)}
        onFocus={() => button.current?.focus()}
        autoComplete={autoComplete ?? "off"}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full text-base opacity-0"
      />

      <Popover.Root open={open && !inSheet} onOpenChange={(next) => (next ? show() : close())}>
        <Popover.Trigger
          ref={button}
          id={id}
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          aria-required={required || undefined}
          disabled={disabled}
          onKeyDown={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return
            const isLetter = opensOnLetter && event.key.length === 1 && event.key !== " "
            if (!isLetter && event.key !== "ArrowDown" && event.key !== "ArrowUp") return
            // Open already: someone types fast or came back with Shift+Tab. The letter then lands in the search.
            if (open) return popup.current?.querySelector<HTMLElement>("[data-first-focus]")?.focus()
            event.preventDefault()
            show(isLetter ? event.key : "")
          }}
          className={cn(
            "relative flex h-12 w-full cursor-pointer items-center gap-2 rounded-lg border border-walnut/50 bg-card px-3.5 text-left text-base text-walnut transition-colors outline-none hover:border-walnut focus-visible:border-walnut focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
            compact && "h-9 border-input px-2.5 text-sm pointer-coarse:h-11",
            className
          )}
          {...aria}
        >
          {before}
          <span className={cn("min-w-0 flex-1 truncate", !text && "text-muted-foreground")}>{text || placeholder}</span>
          <Icon className="size-[1.125em] shrink-0 text-earth" strokeWidth={1.75} aria-hidden="true" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner align="start" sideOffset={6} collisionPadding={8} className="z-50">
            <Popover.Popup
              ref={popup}
              id={popupId}
              aria-label={title}
              {...focus}
              className={cn(
                "flex max-h-(--available-height) max-w-(--available-width) flex-col overflow-hidden rounded-xl border border-border bg-card text-walnut shadow-lg transition-opacity duration-150 outline-none data-ending-style:opacity-0 data-starting-style:opacity-0",
                popupClassName
              )}
            >
              {content}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>

      <Sheet open={open && inSheet} onOpenChange={(next) => { if (!next) close() }}>
        <SheetContent
          ref={popup}
          id={popupId}
          side="bottom"
          showCloseButton={false}
          {...focus}
          className={cn("max-h-[88dvh] gap-0 rounded-t-xl bg-card text-walnut", sheetClassName)}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border py-2 pr-2 pl-4">
            <SheetTitle className="text-xl text-walnut">{title}</SheetTitle>
            <SheetClose render={<Button variant="ghost" size="icon-touch" aria-label="Close" />}><X /></SheetClose>
          </div>
          {content}
        </SheetContent>
      </Sheet>
    </div>
  )
}
