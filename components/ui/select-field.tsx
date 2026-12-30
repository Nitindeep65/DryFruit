"use client"

import * as React from "react"
import { Check, ChevronDown, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { PickerField, usePickedValue, type PickerProps } from "@/components/ui/picker-field"

export interface SelectOption {
  value: string
  label: string
  /** Other names for it, such as "MH". The search and the browser's autofill know them too. */
  also?: string[]
}

/** Longer lists get a search field. */
const SEARCH_FROM = 13

/** "Jammu & Kashmir" and "jammu and kashmir" are the same. */
const plain = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/&/g, " and ").replace(/[^\p{L}\p{N}]+/gu, " ").trim()

const names = ({ label, also = [] }: SelectOption) => [label, ...also].map(plain)

/** Every word that was typed must be the start of a word. Names that begin with it come first. */
function search(options: SelectOption[], text: string) {
  const query = plain(text)
  if (!query) return options
  const found = options.filter((option) => {
    const words = names(option).join(" ").split(" ")
    return query.split(" ").every((typed) => words.some((word) => word.startsWith(typed)))
  })
  const beginsWith = (option: SelectOption) => names(option).some((name) => name.startsWith(query))
  return [...found.filter(beginsWith), ...found.filter((option) => !beginsWith(option))]
}

/**
 * Our own dropdown list, in place of the browser's `<select>`. A popup under the field, or a sheet on phones.
 * Works alone inside a form (`name`, `defaultValue`), or with `value` and `onValueChange`.
 */
export function SelectField({ options, value, defaultValue = "", onValueChange, before, autoComplete, ...picker }: PickerProps & {
  options: SelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** An icon in front of the text. */
  before?: React.ReactNode
  /** Such as "address-level1", so the browser can fill it in from a saved address. */
  autoComplete?: string
}) {
  const [picked, pick] = usePickedValue(value, defaultValue, onValueChange)
  const long = options.length >= SEARCH_FROM

  return (
    <PickerField
      {...picker}
      value={picked}
      text={options.find((option) => option.value === picked)?.label ?? picked}
      before={before}
      icon={ChevronDown}
      autoComplete={autoComplete}
      onFill={(text) => {
        const filled = options.find((option) => option.value === text || names(option).includes(plain(text)))
        if (filled) pick(filled.value)
      }}
      opensOnLetter
      popupClassName="w-max min-w-[max(var(--anchor-width),12rem)] max-w-[min(var(--available-width),max(var(--anchor-width),20rem))]"
      // A search sheet keeps its height, or a short result would slide under the phone's keyboard.
      sheetClassName={long ? "h-[88dvh]" : undefined}
    >
      {({ close, letter }) => (
        <OptionList
          title={picker.title}
          options={options}
          picked={picked}
          searchable={long}
          letter={letter}
          onPick={(next) => {
            if (next !== picked) pick(next)
            close()
          }}
        />
      )}
    </PickerField>
  )
}

function OptionList({ title, options, picked, searchable, letter, onPick }: {
  title: string
  options: SelectOption[]
  picked: string
  searchable: boolean
  letter: string
  onPick: (value: string) => void
}) {
  const id = React.useId()
  const list = React.useRef<HTMLUListElement>(null)
  const field = React.useRef<HTMLInputElement>(null)
  const typed = React.useRef({ text: letter, at: Infinity })
  const [query, setQuery] = React.useState(searchable ? letter : "")
  const shown = searchable ? search(options, query) : options
  const startsWith = (text: string) => options.findIndex((option) => plain(option.label).startsWith(plain(text)))
  /** The option that Enter takes. -1 until the shopper moves, when nothing is chosen yet. */
  const [active, setActive] = React.useState(() =>
    letter ? (searchable ? 0 : startsWith(letter)) : options.findIndex((option) => option.value === picked)
  )
  // On a touch screen the focus starts in the list, so the keyboard does not cover it.
  const [startInSearch] = React.useState(() => searchable && !window.matchMedia("(pointer: coarse)").matches)

  // Opens with the chosen option in view, one row from the top.
  React.useLayoutEffect(() => {
    const row = list.current?.querySelector<HTMLElement>("[data-active]")
    if (row && list.current) list.current.scrollTop = row.offsetTop - row.offsetHeight
  }, [])

  const moveTo = (index: number) => {
    const next = Math.max(0, Math.min(shown.length - 1, index))
    setActive(next)
    const box = list.current
    const row = box?.children[next] as HTMLElement | undefined
    if (!box || !row) return
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 4
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 4
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const inSearch = event.target === field.current
    const steps: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, PageDown: active + 8, PageUp: active - 8 }
    if (!inSearch) Object.assign(steps, { Home: 0, End: shown.length - 1 })

    if (event.key in steps) {
      event.preventDefault()
      moveTo(steps[event.key])
    } else if (event.key === "Enter" || (event.key === " " && !inSearch)) {
      event.preventDefault()
      if (shown[active]) onPick(shown[active].value)
    } else if (!inSearch && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      if (searchable) return field.current?.focus() // the letter lands in the search field
      const { text, at } = typed.current
      typed.current = { text: event.timeStamp - at < 700 ? text + event.key : event.key, at: event.timeStamp }
      const match = [typed.current.text, event.key].map(startsWith).find((index) => index >= 0)
      if (match !== undefined) moveTo(match)
    }
  }

  const activeId = shown[active] ? `${id}-${active}` : undefined
  return (
    <div onKeyDown={onKeyDown} className="flex min-h-0 flex-1 flex-col">
      {searchable && (
        <div className="peer relative shrink-0 border-b border-border p-2">
          <Search className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-earth" aria-hidden="true" />
          <input
            ref={field}
            data-first-focus={startInSearch || undefined}
            role="combobox"
            aria-label={`Search: ${title}`}
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            placeholder="Search"
            value={query}
            onChange={(event) => {
              const text = event.target.value
              setQuery(text)
              setActive(text ? 0 : options.findIndex((option) => option.value === picked))
              if (list.current) list.current.scrollTop = 0
            }}
            className="h-11 w-full rounded-lg border border-walnut/50 bg-card pr-3 pl-9 text-base text-walnut outline-none placeholder:text-muted-foreground focus-visible:border-walnut focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
      )}
      {shown.length === 0 && <p role="status" className="shrink-0 px-4 pt-4 pb-2 text-base text-muted-foreground">Nothing matches “{query}”.</p>}
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={title}
        aria-activedescendant={activeId}
        tabIndex={searchable ? -1 : 0}
        data-first-focus={!startInSearch || undefined}
        className={cn(
          "relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] outline-none",
          // Room to scroll the last rows above the keyboard of a phone.
          "pointer-coarse:peer-focus-within:pb-[45dvh]",
          searchable && "sm:max-h-72"
        )}
      >
        {shown.map((option, index) => (
          <li
            key={option.value}
            id={`${id}-${index}`}
            role="option"
            aria-selected={option.value === picked}
            data-active={index === active || undefined}
            onClick={() => onPick(option.value)}
            onPointerMove={(event) => { if (event.pointerType === "mouse" && index !== active) setActive(index) }}
            className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-base leading-snug select-none aria-selected:font-semibold data-active:bg-sand max-sm:min-h-12 pointer-coarse:min-h-12"
          >
            <span className="min-w-0 flex-1">{option.label}</span>
            <Check className={cn("size-5 shrink-0 text-terracotta", option.value !== picked && "invisible")} strokeWidth={2} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}
