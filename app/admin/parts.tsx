import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Compared } from "@/lib/traffic-report";
import { cn } from "@/lib/utils";

/** The parts that all admin pages are made of. */

export function PageTitle({ title, text, children }: { title: string; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-heading text-3xl text-walnut">{title}</h1>
        {text && <p className="mt-1.5 max-w-2xl text-base text-muted-foreground">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, text, action, className, children }: { title?: string; text?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5", className)}>
      {title && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-walnut">{title}</h2>
            {text && <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const number = (value: number) => Math.round(value).toLocaleString("en-IN");

/** "12 more than the 7 days before". Nothing when there is nothing to compare with. */
function Change({ value: { now, before }, days, write = number }: { value: Compared; days: number; write?: (value: number) => string }) {
  if (before === null) return null;
  const more = now - before;
  const Icon = more > 0 ? ArrowUp : more < 0 ? ArrowDown : Minus;
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-snug text-muted-foreground">
      <Icon className={cn("mt-0.5 size-4 shrink-0", more > 0 ? "text-sage" : "text-earth")} aria-hidden="true" />
      <span>{more === 0 ? "Same as" : <><strong className="font-semibold text-walnut">{write(Math.abs(more))} {more > 0 ? "more" : "less"}</strong> than</>} the {days} days before</span>
    </p>
  );
}

/** One big number with its name. */
export function Tile({ label, value, days, write = number, note }: { label: string; value: Compared; days: number; write?: (value: number) => string; note?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5">
      <p className="text-base text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold text-walnut">{write(value.now)}</p>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
      <Change value={value} days={days} write={write} />
    </div>
  );
}

/** Says how fresh the figures are. They are read again every minute, see use-fresh.ts. */
export function Updated({ at }: { at: Date | null }) {
  if (!at) return null;
  return <p className="text-sm text-muted-foreground">Updated at {at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}. The page looks for news every minute.</p>;
}

/** A list with a bar behind each number. `share` adds "32%" of all. */
export function BarList({ rows, empty, share, max = 8 }: { rows: { key: string; label: React.ReactNode; count: number; value?: string }[]; empty: string; share?: boolean; max?: number }) {
  if (rows.length === 0) return <p className="py-4 text-base text-muted-foreground">{empty}</p>;
  const top = Math.max(...rows.map(({ count }) => count), 1);
  const total = rows.reduce((sum, { count }) => sum + count, 0);
  return (
    <ul className="space-y-3">
      {rows.slice(0, max).map(({ key, label, count, value }) => (
        <li key={key}>
          <div className="flex items-baseline justify-between gap-3 text-base text-walnut">
            <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
            <span className="shrink-0 tabular-nums">
              <strong className="font-semibold">{value ?? number(count)}</strong>
              {share && <span className="ml-2 inline-block w-10 text-right text-sm text-muted-foreground">{Math.round((count / total) * 100)}%</span>}
            </span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-muted" aria-hidden="true">
            <div className="h-2 rounded-full bg-terracotta" style={{ width: `${Math.max((count / top) * 100, count ? 1.5 : 0)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A choice of a few, such as the period. */
export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-lg border border-border bg-card p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn("h-10 rounded-md px-3.5 text-sm font-semibold whitespace-nowrap", option.value === value ? "bg-walnut text-white" : "text-walnut hover:bg-walnut/5")}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** While the first answer is on its way: the shape of what comes. */
export function Loading({ what }: { what: string }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading {what}…</span>
      {["h-24", "h-40", "h-40"].map((height, index) => <div key={index} aria-hidden="true" className={cn("rounded-xl border border-border bg-muted motion-safe:animate-pulse", height)} />)}
    </div>
  );
}

/** Instead of a page that could not be loaded. No invented numbers. */
export function Problem({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-border bg-card p-6">
      <p className="text-base text-walnut">{text}</p>
      <Button variant="quiet" size="touch" className="mt-4" onClick={onRetry}>Try again</Button>
    </div>
  );
}
