"use client"

import * as React from "react"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PickerField, usePickedValue, type PickerProps } from "@/components/ui/picker-field"

/** Today where the shopper is, written like every date here: 2027-01-15. */
export const today = () => new Date().toLocaleDateString("sv-SE")

// A day is text, and is counted in UTC, so no time zone or summer time can move it.
const toDate = (day: string) => new Date(`${day}T00:00Z`)
const toDay = (date: Date) => date.toISOString().slice(0, 10)
const write = (day: string, format: Intl.DateTimeFormatOptions) =>
  toDate(day).toLocaleDateString("en-IN", { ...format, timeZone: "UTC" })

function addDays(day: string, days: number) {
  const date = toDate(day)
  date.setUTCDate(date.getUTCDate() + days)
  return toDay(date)
}

/** The same day in another month, or that month's last day: 31 January becomes 28 February. */
function addMonths(day: string, months: number) {
  const date = toDate(day)
  const wanted = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months)
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(wanted, last))
  return toDay(date)
}

/** 0 for Monday to 6 for Sunday. */
const weekday = (day: string) => (toDate(day).getUTCDay() + 6) % 7

/** "Mon" to "Sun", from a week that began on a Monday. */
const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6].map((index) => {
  const day = addDays("2024-01-01", index)
  return { short: write(day, { weekday: "short" }), long: write(day, { weekday: "long" }) }
})

/**
 * Our own date field, in place of the browser's. It shows "15 January 2027", opens a month,
 * and posts "2027-01-15".
 */
export function DateField({ value, defaultValue = "", onValueChange, min, placeholder = "Choose a date", ...picker }: PickerProps & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The first day that can be chosen: today when left out, "" for any day. */
  min?: string
}) {
  const [picked, pick] = usePickedValue(value, defaultValue, onValueChange)
  return (
    <PickerField
      {...picker}
      placeholder={placeholder}
      value={picked}
      text={picked && write(picked, { day: "numeric", month: "long", year: "numeric" })}
      icon={CalendarDays}
    >
      {({ close }) => (
        <Calendar
          picked={picked}
          min={min ?? today()}
          onPick={(day) => {
            if (day !== picked) pick(day)
            close()
          }}
        />
      )}
    </PickerField>
  )
}

/** One month as a grid, with the keys of the WAI-ARIA date grid: arrows, Home, End, Page Up and Page Down. */
function Calendar({ picked, min, onPick }: { picked: string; min: string; onPick: (day: string) => void }) {
  const notBeforeMin = (day: string) => (day < min ? min : day)
  /** The day that Tab reaches. Its month is the one on screen. */
  const [current, setCurrent] = React.useState(() => notBeforeMin(picked || today()))
  const grid = React.useRef<HTMLTableElement>(null)
  const byKey = React.useRef(false)
  const titleId = React.useId()

  const first = `${current.slice(0, 7)}-01`
  // Always six weeks, so the buttons stay where they are from month to month.
  const weeks = [0, 1, 2, 3, 4, 5].map((week) => WEEKDAYS.map((_, index) => addDays(first, week * 7 + index - weekday(first))))

  React.useEffect(() => {
    if (!byKey.current) return
    byKey.current = false
    grid.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus()
  }, [current])

  const onKeyDown = (event: React.KeyboardEvent) => {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(current, -1),
      ArrowRight: () => addDays(current, 1),
      ArrowUp: () => addDays(current, -7),
      ArrowDown: () => addDays(current, 7),
      Home: () => addDays(current, -weekday(current)),
      End: () => addDays(current, 6 - weekday(current)),
      PageUp: () => addMonths(current, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(current, event.shiftKey ? 12 : 1),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    const next = notBeforeMin(move())
    byKey.current = next !== current
    setCurrent(next)
  }

  const turn = (months: number) => setCurrent(notBeforeMin(addMonths(current, months)))

  return (
    <div className="min-h-0 overflow-y-auto overscroll-contain px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] sm:px-2">
      <div className="mx-auto w-fit">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon-touch" aria-label="Month before" disabled={first <= min} onClick={() => turn(-1)}><ChevronLeft /></Button>
          <p id={titleId} aria-live="polite" className="text-base font-semibold text-walnut">{write(first, { month: "long", year: "numeric" })}</p>
          <Button variant="ghost" size="icon-touch" aria-label="Month after" onClick={() => turn(1)}><ChevronRight /></Button>
        </div>
        <table ref={grid} role="grid" aria-labelledby={titleId} onKeyDown={onKeyDown} className="border-collapse">
          <thead>
            <tr>
              {WEEKDAYS.map(({ short, long }) => (
                <th key={long} scope="col" abbr={long} className="h-8 w-11 text-xs font-medium text-muted-foreground">{short}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]}>
                {week.map((day) => day.slice(0, 7) !== first.slice(0, 7) ? <td key={day} className="size-11 p-0" /> : (
                  <td key={day} role="gridcell" aria-selected={day === picked} className="size-11 p-0">
                    <button
                      type="button"
                      disabled={day < min}
                      tabIndex={day === current ? 0 : -1}
                      data-first-focus={day === current || undefined}
                      aria-label={write(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      aria-current={day === today() ? "date" : undefined}
                      onClick={() => onPick(day)}
                      className={cn(
                        "grid size-11 place-items-center rounded-lg text-base text-walnut tabular-nums outline-none hover:bg-sand focus-visible:ring-2 focus-visible:ring-walnut focus-visible:ring-inset aria-[current]:font-bold aria-[current]:underline aria-[current]:underline-offset-4",
                        "disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted-foreground/50",
                        day === picked && "bg-walnut text-cream hover:bg-walnut focus-visible:ring-gold"
                      )}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {picked && <Button variant="ghost" size="touch" className="w-full font-semibold text-terracotta" onClick={() => onPick("")}>Clear</Button>}
      </div>
    </div>
  )
}
