"use client";

import Link from "next/link";
import { useState } from "react";
import { rupees } from "@/lib/format";
import type { AdminReport } from "@/lib/sales-report";
import { STEPS, WAYS, type Step } from "@/lib/traffic";
import { DayChart } from "../day-chart";
import { BarList, Choice, number, Panel, Tile } from "../parts";

const lines = {
  visits: { name: "visits", label: "visits" },
  views: { name: "views", label: "pages opened" },
  clicks: { name: "clicks", label: "clicks" },
};
type Line = keyof typeof lines;

const longDate = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "3 of 100 visits" is easier to picture than "3.1%". */
const ofHundred = (count: number, visits: number) => {
  const share = (count / visits) * 100;
  return share > 0 && share < 1 ? "less than 1 of 100 visits" : `${Math.min(100, Math.round(share))} of 100 visits`;
};

export function Visitors({ report }: { report: AdminReport }) {
  const { traffic, sales, since, days } = report;
  const [line, setLine] = useState<Line>("visits");

  if (!since) {
    return (
      <Panel title="Visitors and clicks">
        <p className="text-base leading-relaxed text-walnut">
          No visit has been counted yet. Counting starts with the first visitor after this version of the site is online. Earlier visits were not recorded, so they cannot be shown.
        </p>
      </Panel>
    );
  }

  const visits = traffic.visits.now;
  const path = [
    { key: "visit", label: "Opened the shop", count: visits },
    ...(Object.keys(STEPS) as Step[]).map((step) => ({ key: step, label: STEPS[step], count: traffic.steps[step] })),
    { key: "order", label: "Ordered", count: sales.ordersWhileCounting },
  ];
  const pages = (rows: { name: string; label: string; count: number }[]) => rows.map(({ name, label, count }) => ({
    key: name, count, label: name.startsWith("/") ? <Link href={name} target="_blank" className="underline-offset-4 hover:underline">{label}</Link> : label,
  }));
  const list = (rows: { name: string; label: string; count: number }[]) => rows.map(({ name, label, count }) => ({ key: name, label, count }));

  return (
    <section aria-labelledby="visitors" className="space-y-4">
      <div>
        <h2 id="visitors" className="font-heading text-2xl text-walnut">Visitors and clicks</h2>
        <p className="mt-1 text-sm text-muted-foreground">Counted since {longDate(since)}. Today is not over yet. Your own visits do not count while you are signed in here.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Tile label="Visits" value={traffic.visits} days={days} note={`${number(traffic.today.visits)} today`} />
        <Tile label="Pages opened" value={traffic.views} days={days} note={`${number(traffic.today.views)} today`} />
        <Tile label="Clicks" value={traffic.clicks} days={days} note={`${number(traffic.today.clicks)} today`} />
      </div>

      <Ways report={report} />

      <Panel
        title="Day by day"
        action={<Choice label="What to show" value={line} onChange={setLine} options={[{ value: "visits", label: "Visits" }, { value: "views", label: "Pages" }, { value: "clicks", label: "Clicks" }]} />}
      >
        <DayChart rows={traffic.perDay} lines={[lines[line], ...Object.values(lines).filter((each) => each !== lines[line])]} title={`${lines[line].label} on each of the last ${days} days`} />
      </Panel>

      {/* Columns, because the panels differ much in height and a grid would leave holes. */}
      <div className="-mb-4 gap-4 lg:columns-2 [&>*]:mb-4 [&>*]:break-inside-avoid">
        <Panel title="From visit to order" text="How far people got. Each visit counts once per step.">
          {visits === 0 ? <p className="py-4 text-base text-muted-foreground">No visits in this time.</p> : (
            <BarList
              empty=""
              rows={path.map(({ key, label, count }) => ({
                key, count,
                label: <>{label}{key !== "visit" && <span className="block text-sm text-muted-foreground">{ofHundred(count, visits)}</span>}</>,
              }))}
            />
          )}
        </Panel>
        <Panel title="Where they come from" text="The page or app with the link that they pressed.">
          <BarList rows={list(traffic.sources)} empty="No visits in this time." share max={10} />
          <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
            Apps such as WhatsApp often do not say where a link was. Add <code className="rounded bg-muted px-1.5 py-0.5 text-walnut">?utm_source=whatsapp</code> to a link you share, and it is counted under its name.
          </p>
        </Panel>
        <Panel title="What a search leads to" text="The first page that people from Google, other search engines and AI assistants see.">
          <BarList rows={pages(traffic.found)} empty="No page has been noted in this time." max={10} />
        </Panel>
        <Panel title="Pages they open most">
          <BarList rows={pages(traffic.pages)} empty="No pages in this time." max={10} />
        </Panel>
        <Panel title="What they press" text="Every press on a link or a button.">
          <BarList rows={list(traffic.clickList)} empty="No clicks in this time." max={13} />
        </Panel>
        <Panel title="Phone or computer">
          <BarList rows={list(traffic.devices)} empty="No visits in this time." share />
        </Panel>
        <Panel title="What the words mean">
          <dl className="space-y-3 text-base text-walnut [&_dd]:text-muted-foreground [&_dt]:font-semibold">
            <div><dt>Visit</dt><dd>Someone opens the shop. Coming back later counts as a new visit.</dd></div>
            <div><dt>Page opened</dt><dd>One page looked at. One visit often opens several.</dd></div>
            <div><dt>Click</dt><dd>One press on a link or a button, with a finger or a mouse.</dd></div>
          </dl>
          <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
            Only totals are kept. Nobody can see who a visitor was. Some browsers block counting, so the true numbers are a little higher.
          </p>
        </Panel>
      </div>
    </section>
  );
}

/** The question behind all figures: who comes without being asked, and what do they buy? */
function Ways({ report: { traffic, sales } }: { report: AdminReport }) {
  const rows = WAYS.map(({ key, label, text, sources }) => {
    const orders = sales.sources.filter(({ source }) => source && sources.includes(source));
    return {
      key, label, text,
      visits: traffic.sources.filter(({ name }) => (sources as string[]).includes(name)).reduce((sum, { count }) => sum + count, 0) as number | null,
      orders: orders.reduce((sum, order) => sum + order.orders, 0),
      revenue: orders.reduce((sum, order) => sum + order.revenue, 0),
    };
  });
  const unknown = sales.sources.find(({ source }) => source === null);
  if (unknown) rows.push({ key: "unknown", label: "Not known", text: "The page was loaded again before ordering, or the order is from before this was noted", visits: null, orders: unknown.orders, revenue: unknown.revenue });
  const cell = "py-3 pl-3 text-right align-top tabular-nums sm:pl-6";
  return (
    <Panel title="How they found you, and what they bought" text="Orders count for the visit in which they were placed.">
      <table className="w-full text-left text-base text-walnut">
        <thead className="border-b border-border text-sm text-muted-foreground">
          <tr><th scope="col" className="pb-2 font-medium">Way</th><th scope="col" className="pb-2 pl-3 text-right font-medium sm:pl-6">Visits</th><th scope="col" className="pb-2 pl-3 text-right font-medium sm:pl-6">Orders</th><th scope="col" className="pb-2 pl-3 text-right font-medium sm:pl-6">Sales</th></tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(({ key, label, text, visits, orders, revenue }) => (
            <tr key={key}>
              <th scope="row" className="py-3 align-top font-semibold">{label}<span className="block text-sm font-normal text-muted-foreground">{text}</span></th>
              <td className={cell}>{visits === null ? "–" : number(visits)}</td>
              <td className={cell}><strong className="font-semibold">{number(orders)}</strong></td>
              <td className={cell}>{rupees(Math.round(revenue))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
