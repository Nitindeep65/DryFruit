"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/lib/csv";
import { todayInIndia } from "@/lib/festivals";
import { rupees } from "@/lib/format";
import type { AdminReport } from "@/lib/sales-report";
import { isFromSearch } from "@/lib/traffic";
import { cn } from "@/lib/utils";
import { Choice, number, PageTitle, Problem, Updated } from "../parts";
import { useReport, type Days } from "../use-report";
import { Sales } from "./sales";
import { Visitors } from "./visitors";

const periods: { value: Days; label: string }[] = [{ value: 7, label: "7 days" }, { value: 30, label: "30 days" }, { value: 90, label: "90 days" }];

const some = (count: number, one: string, many = `${one}s`) => `${number(count)} ${count === 1 ? one : many}`;

/** The whole page in one or two sentences. */
function inWords({ days, since, traffic, sales }: AdminReport) {
  const money = sales.orders.now ? `${some(sales.orders.now, "order")} brought ${rupees(Math.round(sales.revenue.now))}.` : "There were no sales.";
  if (!since || !traffic.visits.now) return `In the last ${days} days: ${money.charAt(0).toLowerCase()}${money.slice(1)}`;
  const [top] = traffic.sources;
  const searched = sales.sources.filter(({ source }) => source && isFromSearch(source)).reduce((sum, { orders }) => sum + orders, 0);
  const from = top.name === "direct" ? "Most came by typing the address or from an app." : top.name === "other" ? "Most came from other websites." : `Most came from ${top.label}.`;
  return `In the last ${days} days the shop had ${some(traffic.visits.now, "visit")} and ${some(traffic.clicks.now, "click")}. ${from} ${money}${searched ? ` ${some(searched, "order")} came through a search.` : ""}`;
}

export default function AnalyticsPage() {
  const [days, setDays] = useState<Days>(7);
  const { report, problem, loading, reload, at } = useReport(days);

  const save = ({ traffic, sales }: AdminReport) =>
    downloadCsv(`valleynuts-figures-${days}-days-${todayInIndia()}`, [
      ["Day", "Visits", "Pages opened", "Clicks", "Orders", "Sales (INR)"],
      ...traffic.perDay.map(({ day, visits, views, clicks }, index) => [day, visits, views, clicks, sales.perDay[index].orders, sales.perDay[index].revenue]),
    ]);

  return (
    <div className="space-y-6">
      <PageTitle title="Analytics" text={report ? inWords(report) : "How many people visit the shop, and what they do there."}>
        <Choice label="Period" value={days} options={periods} onChange={setDays} />
        <Button variant="quiet" size="touch" className="bg-card" disabled={!report} onClick={() => report && save(report)}><Download /> Export</Button>
      </PageTitle>
      {problem ? <Problem text={problem} onRetry={reload} /> : !report ? (
        <p role="status" className="py-10 text-center text-base text-muted-foreground">Loading the figures…</p>
      ) : (
        <div aria-busy={loading} className={cn("space-y-10 transition-opacity", loading && "opacity-50")}>
          <Visitors report={report} />
          <Sales report={report} />
          <Updated at={at} />
        </div>
      )}
    </div>
  );
}
