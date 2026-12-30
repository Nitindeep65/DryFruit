"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Mail, Phone, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { downloadCsv } from "@/lib/csv";
import { todayInIndia } from "@/lib/festivals";
import { rupees } from "@/lib/format";
import type { Customer } from "@/lib/persistence/customers";
import { askAdmin } from "../admin-fetch";
import { number, PageTitle, Problem } from "../parts";
import { useFresh } from "../use-fresh";

const ORDERS = {
  recent: { label: "Newest order first", sort: (a: Customer, b: Customer) => b.lastOrder.localeCompare(a.lastOrder) },
  spent: { label: "Spent most first", sort: (a: Customer, b: Customer) => b.totalSpent - a.totalSpent },
  orders: { label: "Most orders first", sort: (a: Customer, b: Customer) => b.totalOrders - a.totalOrders },
  name: { label: "By name", sort: (a: Customer, b: Customer) => a.name.localeCompare(b.name) },
};
type SortBy = keyof typeof ORDERS;

const shortDate = (day: string) => new Date(`${day}T00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const link = "inline-flex min-h-11 min-w-0 items-center gap-2 text-base font-medium text-terracotta underline-offset-4 hover:underline";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [problem, setProblem] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("recent");

  const load = useCallback(async () => {
    try {
      setCustomers((await askAdmin<{ customers: Customer[] }>("/api/admin/customers")).customers);
      setProblem("");
    } catch (error) {
      setProblem((error as Error).message);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  useFresh(load);

  const words = search.trim().toLowerCase();
  const digits = words.replace(/\D/g, "");
  const shown = customers
    ?.filter(({ name, email, city, phone }) => `${name} ${email} ${city ?? ""}`.toLowerCase().includes(words) || (digits.length > 2 && (phone ?? "").replace(/\D/g, "").includes(digits)))
    .sort(ORDERS[sortBy].sort);
  const again = customers?.filter(({ totalOrders }) => totalOrders > 1).length ?? 0;

  const save = () =>
    downloadCsv(`valleynuts-customers-${todayInIndia()}`, [
      ["Name", "Email", "Phone", "City", "State", "Orders", "Spent", "First order", "Last order"],
      ...shown!.map((c) => [c.name, c.email, c.phone ?? "", c.city ?? "", c.state ?? "", c.totalOrders, c.totalSpent, c.joinedDate, c.lastOrder]),
    ]);

  return (
    <div className="space-y-5">
      <PageTitle
        title="Customers"
        text={customers ? `${number(customers.length)} ${customers.length === 1 ? "person" : "people"}. ${number(again)} ordered more than once.` : "Who has ordered, how often and for how much."}
      >
        <Button variant="quiet" size="touch" onClick={save} disabled={!shown?.length}><Download /> Export</Button>
      </PageTitle>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="search" aria-label="Search the customers" placeholder="Name, phone, email or city" value={search} onChange={(event) => setSearch(event.target.value)} className="h-12 rounded-lg bg-card pl-11 text-base md:text-base" />
        </div>
        <SelectField aria-label="Sort" title="Sort" options={Object.entries(ORDERS).map(([value, { label }]) => ({ value, label }))} value={sortBy} onValueChange={(value) => setSortBy(value as SortBy)} className="sm:w-56" />
      </div>

      {problem && !customers ? <Problem text={problem} onRetry={load} /> : !shown ? (
        <p role="status" className="py-12 text-center text-base text-muted-foreground">Loading the customers…</p>
      ) : shown.length === 0 ? (
        <p className="rounded-xl border border-border bg-card px-5 py-12 text-center text-base text-muted-foreground">{words ? "Nobody fits this search." : "Nobody has ordered yet."}</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {shown.map((customer) => (
            <li key={customer.id} className="grid gap-x-6 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-5">
              <div className="min-w-0">
                <p className="text-base font-semibold text-walnut [overflow-wrap:anywhere]">{customer.name}</p>
                <p className="text-sm text-muted-foreground">{[customer.city, customer.state].filter(Boolean).join(", ") || "No address yet"}</p>
                <div className="flex flex-wrap gap-x-6">
                  {customer.phone && <a href={`tel:${customer.phone.replace(/[^\d+]/g, "")}`} className={link}><Phone className="size-4 shrink-0" /> {customer.phone}</a>}
                  <a href={`mailto:${customer.email}`} className={link}><Mail className="size-4 shrink-0" /> <span className="truncate">{customer.email}</span></a>
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:items-end sm:gap-0.5">
                <p className="text-lg font-bold tabular-nums text-walnut">{rupees(Math.round(customer.totalSpent))}</p>
                <p className="text-right text-sm text-muted-foreground">{customer.totalOrders === 0 ? "No finished order" : `${customer.totalOrders} ${customer.totalOrders === 1 ? "order" : "orders"}, last on ${shortDate(customer.lastOrder)}`}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
