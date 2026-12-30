import { todayInIndia } from "./festivals";
import { isSale, isToPack, needsRefundCheck, type OrderState } from "./order-stage";
import type { Source } from "./traffic";
import { addDays, daysUntil, type Compared, type TrafficReport } from "./traffic-report";

/** Turns orders into what the admin sees. Only real sales count, see `isSale`. Money is in rupees. */
/** `source` is how the visit of the order began, or null when nobody knows. */
export type OrderFacts = OrderState & { id: number; source: Source | null; createdAt: Date | string | null; total: number; city: string | null };
export type OrderLine = { orderId: number; name: string; quantity: number; total: number };

export type SalesReport = {
  orders: Compared;
  revenue: Compared;
  /** What one order brings on average, or null without orders. */
  average: number | null;
  today: { orders: number; revenue: number };
  perDay: { day: string; orders: number; revenue: number }[];
  products: { name: string; packs: number; revenue: number }[];
  cities: { city: string; orders: number; revenue: number }[];
  /** What each kind of visit brought. Orders of which nobody knows it stand under null. */
  sources: { source: Source | null; orders: number; revenue: number }[];
  /** Orders from the time when visits were counted too, so the two can be compared. */
  ordersWhileCounting: number;
};

/** What /api/admin/analytics answers. */
export type AdminReport = {
  days: number;
  /** The first day that visits were counted, or null before that. */
  since: string | null;
  traffic: TrafficReport;
  sales: SalesReport;
  todo: { toPack: number; checkRefund: number; soldOut: { slug: string; name: string }[]; oddPrices: string[] };
  recentOrders: RecentOrder[];
};
export type RecentOrder = OrderState & { id: number; orderNumber: string; customer: string; products: string[]; total: number; createdAt: string };

const dayOf = ({ createdAt }: OrderFacts) => (createdAt ? todayInIndia(new Date(createdAt)) : "");
const money = (orders: { total: number }[]) => orders.reduce((sum, { total }) => sum + total, 0);

export function todoFrom(orders: OrderState[]) {
  return { toPack: orders.filter(isToPack).length, checkRefund: orders.filter(needsRefundCheck).length };
}

export function salesReport(orders: OrderFacts[], lines: OrderLine[], { today, days, since }: { today: string; days: number; since: string | null }): SalesReport {
  const period = daysUntil(today, days);
  const [first] = period;
  const sales = orders.filter(isSale).map((order) => ({ ...order, day: dayOf(order) }));
  const now = sales.filter(({ day }) => day >= first && day <= today);
  const before = sales.filter(({ day }) => day < first && day >= addDays(first, -days));

  const perDay = period.map((day) => {
    const list = now.filter((order) => order.day === day);
    return { day, orders: list.length, revenue: money(list) };
  });

  const ids = new Set(now.map(({ id }) => id));
  const products = new Map<string, { name: string; packs: number; revenue: number }>();
  for (const { orderId, name, quantity, total } of lines) {
    if (!ids.has(orderId)) continue;
    const entry = products.get(name) ?? { name, packs: 0, revenue: 0 };
    products.set(name, { name, packs: entry.packs + quantity, revenue: entry.revenue + total });
  }

  // People write the same city as "Pune", "pune" and "PUNE ".
  const cities = new Map<string, { city: string; orders: number; revenue: number }>();
  for (const order of now) {
    const city = order.city?.trim();
    if (!city) continue;
    const entry = cities.get(city.toLowerCase()) ?? { city, orders: 0, revenue: 0 };
    cities.set(city.toLowerCase(), { ...entry, orders: entry.orders + 1, revenue: entry.revenue + order.total });
  }

  const sources = new Map<Source | null, { source: Source | null; orders: number; revenue: number }>();
  for (const { source, total } of now) {
    const entry = sources.get(source) ?? { source, orders: 0, revenue: 0 };
    sources.set(source, { source, orders: entry.orders + 1, revenue: entry.revenue + total });
  }

  return {
    orders: { now: now.length, before: before.length },
    revenue: { now: money(now), before: money(before) },
    average: now.length ? money(now) / now.length : null,
    today: perDay[perDay.length - 1],
    perDay,
    products: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 8),
    cities: [...cities.values()].sort((a, b) => b.orders - a.orders || b.revenue - a.revenue).slice(0, 8),
    sources: [...sources.values()],
    ordersWhileCounting: since ? now.filter(({ day }) => day >= since).length : 0,
  };
}
