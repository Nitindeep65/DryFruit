"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronRight, IndianRupee, PackageOpen, RotateCcw, ShoppingBag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { rupees } from "@/lib/format";
import { paymentWords, stageOf } from "@/lib/order-stage";
import type { AdminReport } from "@/lib/sales-report";
import { cn } from "@/lib/utils";
import { DayChart } from "./day-chart";
import { number, PageTitle, Panel, Problem, Tile, Updated } from "./parts";
import { StageTag } from "./stage-tag";
import { useReport } from "./use-report";

const DAYS = 7;
const whole = (amount: number) => rupees(Math.round(amount));

export default function DashboardPage() {
  const { report, problem, loading, reload, at } = useReport(DAYS);
  return (
    <div className="space-y-6">
      <PageTitle title="Dashboard" text={new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })} />
      {problem ? <Problem text={problem} onRetry={reload} /> : !report ? (
        <p role="status" className="py-10 text-center text-base text-muted-foreground">Loading…</p>
      ) : (
        <div aria-busy={loading} className="space-y-4">
          <ToDo {...report.todo} />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile label="Visits, 7 days" value={report.traffic.visits} days={DAYS} note={`${number(report.traffic.today.visits)} today`} />
            <Tile label="Clicks, 7 days" value={report.traffic.clicks} days={DAYS} note={`${number(report.traffic.today.clicks)} today`} />
            <Tile label="Orders, 7 days" value={report.sales.orders} days={DAYS} note={`${number(report.sales.today.orders)} today`} />
            <Tile label="Sales, 7 days" value={report.sales.revenue} days={DAYS} write={whole} note={`${whole(report.sales.today.revenue)} today`} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
            <RecentOrders orders={report.recentOrders} />
            <Panel title="Visits, day by day" action={<MoreLink href="/admin/analytics">All figures</MoreLink>}>
              {report.since ? (
                <DayChart rows={report.traffic.perDay} lines={[{ name: "visits", label: "visits" }, { name: "views", label: "pages opened" }, { name: "clicks", label: "clicks" }]} title="Visits on each of the last 7 days" className="h-48" />
              ) : (
                <p className="text-base leading-relaxed text-muted-foreground">No visit has been counted yet. Counting starts with the first visitor after this version of the site is online.</p>
              )}
            </Panel>
          </div>
          <Updated at={at} />
        </div>
      )}
    </div>
  );
}

const MoreLink = ({ href, children }: { href: string; children: string }) => (
  <Link href={href} className="-my-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-terracotta underline-offset-4 hover:underline">{children} <ArrowRight className="size-4" /></Link>
);

const some = (names: string[]) => names.slice(0, 3).join(", ") + (names.length > 3 ? " and more" : "");

/** What waits for the owner, the most urgent first. */
function ToDo({ toPack, checkRefund, soldOut, oddPrices }: AdminReport["todo"]) {
  const jobs = [
    toPack > 0 && { href: "/admin/orders", icon: PackageOpen, title: `${toPack} ${toPack === 1 ? "order" : "orders"} to pack and send`, text: "Paid, or cash on delivery." },
    checkRefund > 0 && { href: "/admin/orders?stage=cancelled", icon: RotateCcw, title: `${checkRefund} cancelled ${checkRefund === 1 ? "order was" : "orders were"} paid`, text: "Check at Razorpay whether the money went back." },
    soldOut.length > 0 && { href: "/admin/products?show=out", icon: ShoppingBag, title: `${soldOut.length} ${soldOut.length === 1 ? "product is" : "products are"} sold out`, text: some(soldOut.map(({ name }) => name)) },
    oddPrices.length > 0 && { href: "/admin/products?show=check", icon: IndianRupee, title: `Check the price of ${oddPrices.length} ${oddPrices.length === 1 ? "product" : "products"}`, text: some(oddPrices) },
  ].filter((job) => job !== false);

  if (jobs.length === 0) {
    return <p className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-base text-walnut sm:p-5"><Check className="size-5 shrink-0 text-sage" /> Nothing waits for you. New orders appear here.</p>;
  }
  return (
    <section aria-label="Waits for you">
      <ul className={cn("grid gap-3", jobs.length > 1 && "md:grid-cols-2", jobs.length > 2 && "lg:grid-cols-3")}>
        {jobs.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <Link href={href} className="flex h-full items-center gap-4 rounded-xl border border-terracotta/40 bg-card p-4 hover:border-terracotta">
              <Icon className="size-6 shrink-0 text-terracotta" strokeWidth={1.75} />
              <span className="min-w-0 flex-1"><span className="block text-base font-semibold text-walnut">{title}</span><span className="block text-sm text-muted-foreground">{text}</span></span>
              <ChevronRight className="size-5 shrink-0 text-earth" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentOrders({ orders }: { orders: AdminReport["recentOrders"] }) {
  return (
    <Panel title="Newest orders" action={<MoreLink href="/admin/orders">All orders</MoreLink>}>
      {orders.length === 0 ? (
        <div className="py-4">
          <p className="text-base text-muted-foreground">No orders yet. They appear here as soon as someone buys.</p>
          <Link href="/admin/products" className={cn(buttonVariants({ variant: "quiet", size: "touch" }), "mt-4")}>Look at your products</Link>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/admin/orders?search=${encodeURIComponent(order.orderNumber)}`} className="flex items-center gap-3 rounded-lg py-3 hover:bg-walnut/3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold text-walnut">{order.customer}</span>
                  <span className="block truncate text-sm text-muted-foreground">{order.products[0] ?? "No products"}{order.products.length > 1 && ` and ${order.products.length - 1} more`}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-base font-semibold tabular-nums text-walnut">{whole(order.total)}</span>
                  <span className="block text-sm text-muted-foreground">{paymentWords(order)}</span>
                </span>
                <StageTag stage={stageOf(order)} className="hidden w-24 justify-center sm:inline-flex" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
