import { and, gte, notInArray, sql } from "drizzle-orm";
import { getPosts } from "@/lib/blog";
import { db, isDatabaseConfigured } from "@/lib/db";
import { todayInIndia } from "@/lib/festivals";
import { FEES } from "@/lib/order-stage";
import { oddPacks } from "@/lib/price-check";
import { salesReport, todoFrom, type AdminReport, type OrderFacts, type OrderLine } from "@/lib/sales-report";
import { orderItems, orders } from "@/lib/schema";
import { addDays, daysUntil, trafficReport } from "@/lib/traffic-report";
import { countingSince, readCounts } from "./counters";
import { readOrderSources } from "./order-sources";
import { listOrders } from "./orders";
import { listProducts } from "./products";
import { getMeantPrices } from "./settings";

/** All orders, but only what the figures need, and what was in those of the last `days` days. Amounts in rupees. */
async function readOrders(days: number): Promise<{ facts: OrderFacts[]; lines: OrderLine[] }> {
  const cameFrom = await readOrderSources();
  if (isDatabaseConfigured && db) {
    // A day more than asked, because a day in India begins before it does in the database.
    const from = new Date(Date.now() - (days + 1) * 24 * 60 * 60 * 1000);
    const [facts, lines] = await Promise.all([
      db.select({
        id: orders.id, orderNumber: orders.orderNumber, createdAt: orders.createdAt, total: orders.total, city: sql<string | null>`${orders.shippingAddress} ->> 'city'`,
        orderStatus: orders.orderStatus, paymentStatus: orders.paymentStatus, paymentMethod: orders.paymentMethod,
      }).from(orders),
      db.select({ orderId: orderItems.orderId, name: orderItems.productName, quantity: orderItems.quantity, total: orderItems.total })
        .from(orderItems).where(and(gte(orderItems.createdAt, from), notInArray(orderItems.productSlug, FEES))),
    ]);
    return {
      facts: facts.map(({ orderNumber, ...order }) => ({ ...order, source: cameFrom.get(orderNumber) ?? null, total: order.total / 100 })),
      lines: lines.map((line) => ({ ...line, total: line.total / 100 })),
    };
  }
  const { orders: list } = await listOrders({ limit: Infinity });
  return {
    facts: list.map((order) => ({ ...order, source: cameFrom.get(order.orderNumber) ?? null, total: order.total / 100, city: order.shippingAddress?.city ?? null })),
    lines: list.flatMap(({ id, items }) => (items ?? []).filter((item) => !FEES.includes(item.productSlug)).map((item) => ({ orderId: id, name: item.productName, quantity: item.quantity, total: item.total / 100 }))),
  };
}

/** Everything the dashboard and the Analytics page show about the last `days` days, today included. */
export async function getAnalytics(days: number): Promise<AdminReport> {
  const today = todayInIndia();
  const [first] = daysUntil(today, days);
  const [since, counts, { facts, lines }, { products }, { orders: recent }, meant] = await Promise.all([
    countingSince(),
    readCounts(addDays(first, -days), today),
    readOrders(days),
    listProducts({ limit: 500 }),
    listOrders({ limit: 5 }),
    getMeantPrices(),
  ]);
  const titles = Object.fromEntries([
    ...products.map(({ slug, name }) => [`/product/${slug}`, name]),
    ...getPosts().map(({ slug, title }) => [`/blog/${slug}`, `Article: ${title}`]),
  ]);
  return {
    days,
    since,
    traffic: trafficReport(counts, { today, days, since, titles }),
    sales: salesReport(facts, lines, { today, days, since }),
    todo: {
      ...todoFrom(facts),
      soldOut: products.filter(({ variants }) => !variants.some(({ inStock }) => inStock)).map(({ slug, name }) => ({ slug, name })),
      oddPrices: products
        .filter(({ name, variants }) => oddPacks(name, variants.map(({ sku, weight, weightUnit, price }) => ({ sku, weight, weightUnit: weightUnit ?? "g", price: price / 100 })), meant).length > 0)
        .map(({ name }) => name),
    },
    recentOrders: recent.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customer: order.guestName || "Guest",
      products: (order.items ?? []).filter((item) => !FEES.includes(item.productSlug)).map(({ productName }) => productName),
      total: order.total / 100,
      createdAt: new Date(order.createdAt ?? 0).toISOString(),
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
    })),
  };
}
