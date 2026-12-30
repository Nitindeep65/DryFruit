import { db, isDatabaseConfigured } from "@/lib/db";
import { todayInIndia } from "@/lib/festivals";
import { isSale, type OrderState } from "@/lib/order-stage";
import { orders, users } from "@/lib/schema";
import { listOrders } from "./orders";

export type Customer = {
  /** The email, in small letters. One person is one email. */
  id: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  totalOrders: number;
  /** In rupees. */
  totalSpent: number;
  /** Days in India: "2026-12-30". Without a finished order, `lastOrder` is the day they came. */
  joinedDate: string;
  lastOrder: string;
};

type Account = { email: string; name: string | null; phone: string | null; city: string | null; state: string | null; createdAt: Date | string | null };
type Order = OrderState & { guestName: string | null; guestEmail: string | null; guestPhone: string | null; shippingAddress: { city?: string; state?: string } | null; total: number; createdAt: Date | string | null };

/** Everyone who has an account or has ordered. Only real sales count: cancelled and unpaid orders brought no money. */
export function customersFrom(accounts: Account[], placed: Order[]): Customer[] {
  const people = new Map<string, { account?: Account; orders: Order[] }>();
  const person = (email: string) => {
    const id = email.trim().toLowerCase();
    if (!people.has(id)) people.set(id, { orders: [] });
    return people.get(id)!;
  };
  for (const account of accounts) person(account.email).account = account;
  for (const order of placed) if (order.guestEmail?.trim()) person(order.guestEmail).orders.push(order);

  const time = (at: Date | string | null) => new Date(at ?? 0).getTime();
  return [...people].map(([id, { account, orders: theirs }]) => {
    const newestFirst = theirs.sort((a, b) => time(b.createdAt) - time(a.createdAt));
    const sales = newestFirst.filter(isSale);
    const [latest] = newestFirst;
    const first = [account?.createdAt, newestFirst.at(-1)?.createdAt].flatMap((at) => (at ? [time(at)] : []));
    const joined = todayInIndia(new Date(first.length ? Math.min(...first) : 0));
    return {
      id,
      email: account?.email ?? latest.guestEmail!.trim(),
      // What they wrote with the latest order is the newest we know.
      name: latest?.guestName || account?.name || id.split("@")[0],
      phone: latest?.guestPhone ?? account?.phone ?? null,
      city: latest?.shippingAddress?.city ?? account?.city ?? null,
      state: latest?.shippingAddress?.state ?? account?.state ?? null,
      totalOrders: sales.length,
      totalSpent: sales.reduce((sum, { total }) => sum + total, 0) / 100,
      joinedDate: joined,
      lastOrder: sales.length ? todayInIndia(new Date(time(sales[0].createdAt))) : joined,
    };
  });
}

export async function listCustomers(): Promise<{ customers: Customer[]; source: "database" | "file" }> {
  if (!isDatabaseConfigured || !db) return { customers: customersFrom([], (await listOrders({ limit: Infinity })).orders), source: "file" };
  const [accounts, placed] = await Promise.all([
    db.select({ email: users.email, name: users.name, phone: users.phone, city: users.city, state: users.state, createdAt: users.createdAt }).from(users),
    db.select({
      guestName: orders.guestName, guestEmail: orders.guestEmail, guestPhone: orders.guestPhone, shippingAddress: orders.shippingAddress, total: orders.total, createdAt: orders.createdAt,
      orderStatus: orders.orderStatus, paymentStatus: orders.paymentStatus, paymentMethod: orders.paymentMethod,
    }).from(orders),
  ]);
  return { customers: customersFrom(accounts, placed), source: "database" };
}
