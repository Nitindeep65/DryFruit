"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const date = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", ...options });
export const shortDay = (day: string) => date(day, { day: "numeric", month: "short" });
const longDay = (day: string) => date(day, { weekday: "long", day: "numeric", month: "long" });

type Row = { day: string } & Record<string, number | string>;
/** `name` is the number to show, `label` its word for the tooltip, for example "visits". */
type Line = { name: string; label: string; write?: (value: number) => string };

const plain = (value: number) => value.toLocaleString("en-IN");

/** One bar for each day. Pointing at a day shows all `lines`, the bars show the first. */
export function DayChart({ rows, lines, title, className }: { rows: Row[]; lines: Line[]; title: string; className?: string }) {
  const mounted = useMounted();
  const [asTable, setAsTable] = useState(false);
  const [shown] = lines;
  const write = shown.write ?? plain;
  return (
    <div>
      {asTable ? (
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-base text-walnut">
            <caption className="sr-only">{title}</caption>
            <thead className="sticky top-0 bg-card text-left text-sm text-muted-foreground">
              <tr><th scope="col" className="py-2 pr-3 font-semibold">Day</th>{lines.map(({ name, label }) => <th key={name} scope="col" className="py-2 pl-3 text-right font-semibold first-letter:uppercase">{label}</th>)}</tr>
            </thead>
            <tbody>
              {rows.toReversed().map((row) => (
                <tr key={row.day} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 text-left font-normal">{shortDay(row.day)}</th>
                  {lines.map(({ name, write = plain }) => <td key={name} className="py-2 pl-3 text-right tabular-nums">{write(Number(row[name]))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div role="img" aria-label={`${title}. The table below has every number.`} className={cn("h-60", className)}>
          {mounted && (
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 192 }}>
              <BarChart data={rows} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} accessibilityLayer={false}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tickFormatter={shortDay} tick={{ fill: "var(--muted-foreground)", fontSize: 13 }} tickLine={false} axisLine={{ stroke: "var(--border)" }} minTickGap={24} />
                <YAxis width="auto" allowDecimals={false} tickFormatter={write} tick={{ fill: "var(--muted-foreground)", fontSize: 13 }} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: "var(--walnut)", fillOpacity: 0.06 }}
                  isAnimationActive={false}
                  content={({ active, payload }) => {
                    const row = active ? (payload?.[0]?.payload as Row | undefined) : undefined;
                    if (!row) return null;
                    return (
                      <div className="rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm text-muted-foreground shadow-lg">
                        <p className="mb-1">{longDay(row.day)}</p>
                        {lines.map(({ name, label, write = plain }) => <p key={name}><strong className="text-base font-semibold tabular-nums text-walnut">{write(Number(row[name]))}</strong> {label}</p>)}
                      </div>
                    );
                  }}
                />
                <Bar dataKey={shown.name} fill="var(--terracotta)" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
      <button type="button" onClick={() => setAsTable(!asTable)} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
        {asTable ? "Show the picture" : "Show the numbers as a table"}
      </button>
    </div>
  );
}
