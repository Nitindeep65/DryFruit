"use client";

import { rupees } from "@/lib/format";
import type { AdminReport } from "@/lib/sales-report";
import { DayChart } from "../day-chart";
import { BarList, number, Panel, Tile } from "../parts";

const whole = (amount: number) => rupees(Math.round(amount));

export function Sales({ report: { sales, days } }: { report: AdminReport }) {
  return (
    <section aria-labelledby="sales" className="space-y-4">
      <div>
        <h2 id="sales" className="font-heading text-2xl text-walnut">Sales</h2>
        <p className="mt-1 text-sm text-muted-foreground">Paid orders and cash on delivery. Cancelled, refunded and unpaid orders are left out.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Tile label="Sales" value={sales.revenue} days={days} write={whole} note={`${whole(sales.today.revenue)} today`} />
        <Tile label="Orders" value={sales.orders} days={days} note={`${number(sales.today.orders)} today`} />
        <div className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5">
          <p className="text-base text-muted-foreground">One order on average</p>
          <p className="mt-1 text-3xl font-bold text-walnut">{sales.average === null ? "No orders" : whole(sales.average)}</p>
        </div>
      </div>
      <Panel title="Sales day by day">
        <DayChart rows={sales.perDay} lines={[{ name: "revenue", label: "sales", write: whole }, { name: "orders", label: "orders" }]} title={`Sales on each of the last ${days} days`} />
      </Panel>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title="What sold">
          <BarList
            rows={sales.products.map(({ name, packs, revenue }) => ({ key: name, count: revenue, value: whole(revenue), label: <>{name}<span className="block text-sm text-muted-foreground">{number(packs)} {packs === 1 ? "pack" : "packs"}</span></> }))}
            empty="Nothing was sold in this time."
          />
        </Panel>
        <Panel title="Where orders go">
          <BarList
            rows={sales.cities.map(({ city, orders, revenue }) => ({ key: city, count: orders, value: `${number(orders)} ${orders === 1 ? "order" : "orders"}`, label: <>{city}<span className="block text-sm text-muted-foreground">{whole(revenue)}</span></> }))}
            empty="No orders in this time."
          />
        </Panel>
      </div>
    </section>
  );
}
