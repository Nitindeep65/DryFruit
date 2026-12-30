import { db, isDatabaseConfigured } from "@/lib/db";
import { orders, orderItems } from "@/lib/schema";
import { changeFile, readJsonFile, writeJsonFile } from "@/lib/file-store";
import type { Parcel } from "@/lib/couriers";
import { STAGES, stageOf, type Stage } from "@/lib/order-stage";
import { and, count, eq, desc, ilike, isNotNull, isNull, or, sql } from "drizzle-orm";
import { createHmac, randomUUID } from "crypto";

export type StoredOrderItem = {
  id: number;
  productName: string;
  productSlug: string;
  quantity: number;
  price: number;
  total: number;
  variantDetails?: { weight: number; weightUnit: string; grade?: string };
};

export type StoredOrder = {
  id: number;
  orderNumber: string;
  guestName: string | null;
  guestEmail: string | null;
  guestPhone: string | null;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  total: number;
  paymentStatus: string;
  orderStatus: string;
  paymentMethod: string | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  courierName?: string | null;
  trackingNumber?: string | null;
  createdAt: string;
  updatedAt: string;
  items: StoredOrderItem[];
};

type OrdersFile = { orders: StoredOrder[]; nextId: number };

const FILE = "orders.json";

function now() {
  return new Date().toISOString();
}

function defaultOrders(): OrdersFile {
  const ts = now();
  const mk = (
    id: number,
    orderNumber: string,
    guestName: string,
    guestEmail: string,
    guestPhone: string,
    city: string,
    state: string,
    pincode: string,
    items: StoredOrderItem[],
    subtotal: number,
    shippingCost: number,
    total: number,
    orderStatus: string,
    paymentStatus: string,
    paymentMethod: string,
    createdAt: string
  ): StoredOrder => ({
    id,
    orderNumber,
    guestName,
    guestEmail,
    guestPhone,
    shippingAddress: { line1: "123 Main Street", city, state, pincode, country: "India" },
    subtotal,
    shippingCost,
    discountAmount: 0,
    total,
    paymentStatus,
    orderStatus,
    paymentMethod,
    createdAt,
    updatedAt: ts,
    items,
  });

  return {
    nextId: 9,
    orders: [
      mk(1, "VN-0001", "Rahul Sharma", "rahul@email.com", "+91 98765 43210", "Mumbai", "Maharashtra", "400001",
        [{ id: 1, productName: "Premium Almonds 500g", productSlug: "premium-almonds", quantity: 2, price: 44900, total: 89800 },
          { id: 2, productName: "Trail Mix 250g", productSlug: "trail-mix", quantity: 1, price: 29900, total: 29900 }],
        119700, 0, 119700, "delivered", "completed", "UPI", "2024-01-15T10:00:00.000Z"),
      mk(2, "VN-0002", "Priya Patel", "priya@email.com", "+91 98765 43211", "Delhi", "NCR", "110001",
        [{ id: 3, productName: "Kashmiri Walnuts 1kg", productSlug: "kashmiri-walnuts", quantity: 1, price: 109900, total: 109900 }],
        109900, 4900, 114800, "processing", "completed", "Card", "2024-01-15T08:00:00.000Z"),
      mk(3, "VN-0003", "Amit Kumar", "amit@email.com", "+91 98765 43212", "Bangalore", "Karnataka", "560001",
        [{ id: 4, productName: "Trail Mix 250g", productSlug: "trail-mix", quantity: 3, price: 29900, total: 89700 }],
        89700, 4900, 94600, "shipped", "pending", "UPI", "2024-01-14T12:00:00.000Z"),
      mk(4, "VN-0004", "Sneha Gupta", "sneha@email.com", "+91 98765 43213", "Pune", "Maharashtra", "411001",
        [{ id: 5, productName: "Gift Box Premium", productSlug: "gift-box", quantity: 2, price: 149900, total: 299800 }],
        299800, 0, 299800, "pending", "pending", "UPI", "2024-01-14T09:00:00.000Z"),
      mk(5, "VN-0005", "Vikram Singh", "vikram@email.com", "+91 98765 43214", "Jaipur", "Rajasthan", "302001",
        [{ id: 6, productName: "Cashews Premium 500g", productSlug: "cashews", quantity: 2, price: 54900, total: 109800 },
          { id: 7, productName: "Dates Medjool 500g", productSlug: "dates", quantity: 1, price: 39900, total: 39900 }],
        149700, 0, 149700, "delivered", "completed", "UPI", "2024-01-13T15:00:00.000Z"),
      mk(6, "VN-0006", "Neha Reddy", "neha@email.com", "+91 98765 43215", "Hyderabad", "Telangana", "500001",
        [{ id: 8, productName: "Pistachios 250g", productSlug: "pistachios", quantity: 1, price: 39900, total: 39900 }],
        39900, 4900, 44800, "cancelled", "refunded", "Card", "2024-01-13T11:00:00.000Z"),
      mk(7, "VN-0007", "Arjun Mehta", "arjun@email.com", "+91 98765 43216", "Chennai", "Tamil Nadu", "600001",
        [{ id: 9, productName: "Superfood Seed Mix 400g", productSlug: "seed-mix", quantity: 2, price: 34900, total: 69800 }],
        69800, 4900, 74700, "processing", "completed", "UPI", "2024-01-16T07:00:00.000Z"),
      mk(8, "VN-0008", "Kavya Nair", "kavya@email.com", "+91 98765 43217", "Kochi", "Kerala", "682001",
        [{ id: 10, productName: "Natural Almond Butter 400g", productSlug: "almond-butter", quantity: 1, price: 64900, total: 64900 },
          { id: 11, productName: "Medjool Dates 500g", productSlug: "dates", quantity: 2, price: 34900, total: 69800 }],
        134700, 0, 134700, "shipped", "completed", "Card", "2024-01-16T06:00:00.000Z"),
    ],
  };
}

async function loadFile(): Promise<OrdersFile> {
  const data = await readJsonFile<OrdersFile | null>(FILE, null as unknown as OrdersFile);
  if (!data?.orders?.length) {
    // Made-up examples are for local development only. A live shop starts empty.
    if (process.env.NODE_ENV === "production") return data ?? { ...defaultOrders(), orders: [] };
    return defaultOrders();
  }
  return data;
}

async function saveFile(data: OrdersFile) {
  await writeJsonFile(FILE, data);
}

/** In SQL what `stageOf` in lib/order-stage.ts says about one order. */
function inStage(stage: Stage) {
  const isWaiting = sql`coalesce(${orders.orderStatus}::text, 'pending') = 'pending'`;
  const isSure = sql`(lower(coalesce(${orders.paymentMethod}, '')) = 'cod' or coalesce(${orders.paymentStatus}::text, '') = 'completed')`;
  if (stage === "new") return and(isWaiting, isSure);
  if (stage === "unpaid") return and(isWaiting, sql`not ${isSure}`);
  if (stage === "cancelled") return or(eq(orders.orderStatus, "cancelled"), eq(orders.orderStatus, "refunded"));
  return eq(orders.orderStatus, stage);
}

/** Newest first. `search` looks at the number, name, email, phone and city. */
export async function listOrders(options: { stage?: Stage; search?: string; limit?: number; offset?: number } = {}) {
  const { stage, limit = 50, offset = 0 } = options;
  const search = options.search?.trim().toLowerCase();
  // People write a phone number as "98765 43210". It is kept without spaces.
  const phone = search && (/^[+\d\s-]+$/.test(search) ? search.replace(/[\s-]/g, "") : search);

  if (isDatabaseConfigured && db) {
    const pattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;
    const like = search && pattern(search);
    const list = await db.query.orders.findMany({
      where: and(
        stage && inStage(stage),
        like && phone
          ? or(
              ilike(orders.orderNumber, like), ilike(orders.guestName, like), ilike(orders.guestEmail, like), ilike(orders.guestPhone, pattern(phone)),
              sql`${orders.shippingAddress} ->> 'city' ilike ${like}`
            )
          : undefined
      ),
      limit: Number.isFinite(limit) ? limit : undefined,
      offset,
      orderBy: [desc(orders.createdAt), desc(orders.id)],
      with: { items: true },
    });
    return { orders: list, source: "database" as const };
  }

  const file = await loadFile();
  const list = file.orders.filter(
    (order) =>
      (!stage || stageOf(order) === stage) &&
      (!search || [order.orderNumber, order.guestName, order.guestEmail, order.shippingAddress.city].some((text) => text?.toLowerCase().includes(search)) || (phone && order.guestPhone?.includes(phone)))
  );
  list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { orders: list.slice(offset, offset + limit), source: "file" as const };
}

/** How many orders are in each stage. */
export async function countOrders(): Promise<Record<Stage, number>> {
  const counts = Object.fromEntries(Object.keys(STAGES).map((stage) => [stage, 0])) as Record<Stage, number>;
  if (isDatabaseConfigured && db) {
    const { orderStatus, paymentStatus, paymentMethod } = orders;
    const groups = await db.select({ orderStatus, paymentStatus, paymentMethod, count: count() }).from(orders).groupBy(orderStatus, paymentStatus, paymentMethod);
    for (const group of groups) counts[stageOf(group)] += group.count;
  } else {
    for (const order of (await loadFile()).orders) counts[stageOf(order)] += 1;
  }
  return counts;
}

/** What the owner changes by hand. Only what is named changes. False when there is no such order. */
export async function updateOrder(orderId: number, change: { orderStatus?: string } & Partial<Parcel>) {
  if (isDatabaseConfigured && db) {
    const found = await db.update(orders)
      .set({ ...change, orderStatus: change.orderStatus as typeof orders.$inferInsert.orderStatus, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning({ id: orders.id });
    return found.length > 0;
  }

  return changeFile(FILE, async () => {
    const file = await loadFile();
    const order = file.orders.find((o) => o.id === orderId);
    if (!order) return false;
    Object.assign(order, change, { updatedAt: now() });
    await saveFile(file);
    return true;
  });
}

/** The courier of the parcel that was sent last, so that the owner need not choose it each time. */
export async function lastCourier(): Promise<string | null> {
  if (isDatabaseConfigured && db) {
    const [last] = await db.select({ name: orders.courierName }).from(orders).where(isNotNull(orders.courierName)).orderBy(desc(orders.updatedAt)).limit(1);
    return last?.name ?? null;
  }
  const sent = (await loadFile()).orders.filter(({ courierName }) => courierName).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return sent[0]?.courierName ?? null;
}

export async function deleteOrder(orderId: number) {
  if (isDatabaseConfigured && db) {
    await db.delete(orders).where(eq(orders.id, orderId));
    return true;
  }
  return changeFile(FILE, async () => {
    const file = await loadFile();
    const before = file.orders.length;
    file.orders = file.orders.filter((o) => o.id !== orderId);
    if (file.orders.length === before) return false;
    await saveFile(file);
    return true;
  });
}

/**
 * The order number that belongs to an order key. The key is random, so one number does
 * not reveal the next. The secret keeps people with a number from searching for a key that
 * fits. Anyone with the number can see that order's status on the tracking page. Letters
 * and digits that look alike (0/O, 1/I/L) are left out.
 */
function orderNumberFor(key: string) {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const hash = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET ?? "").update(`order number for ${key}`).digest();
  return `VN-${Array.from({ length: 10 }, (_, i) => alphabet[hash.readUInt16BE(i * 2) % alphabet.length]).join("")}`;
}

/** Only the browser that placed the order knows its key. */
export async function getOrderByKey(key: string) {
  return getOrderByNumber(orderNumberFor(key));
}

/**
 * Creates an order. Amounts are in paise and must come from the server. A second call
 * with the same key returns the first order (`isNew` is false), so a repeated request
 * does not order twice.
 */
export async function createOrder(payload: {
  key?: string;
  guestName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  shippingAddress: StoredOrder['shippingAddress'];
  subtotal: number;
  shippingCost: number;
  discountAmount?: number;
  total: number;
  paymentMethod?: string | null;
  items: StoredOrderItem[];
}) {
  const orderNumber = orderNumberFor(payload.key ?? randomUUID());

  if (isDatabaseConfigured && db) {
    // Together or not at all, so there is never an order without its items. A database
    // error is returned to the caller. Saving to a file instead would lose the order on
    // serverless hosting after the customer has paid.
    let row: typeof orders.$inferSelect;
    try {
      [[row]] = await db.batch([
        db.insert(orders).values({
          orderNumber,
          guestName: payload.guestName ?? null,
          guestEmail: payload.guestEmail ?? null,
          guestPhone: payload.guestPhone ?? null,
          shippingAddress: payload.shippingAddress,
          subtotal: payload.subtotal,
          shippingCost: payload.shippingCost,
          discountAmount: payload.discountAmount ?? 0,
          total: payload.total,
          paymentStatus: 'pending',
          orderStatus: 'pending',
          paymentMethod: payload.paymentMethod ?? null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }).returning(),
        db.insert(orderItems).values(
          payload.items.map((it) => ({
            orderId: sql`(select id from orders where order_number = ${orderNumber})`,
            productId: null,
            variantId: null,
            productName: it.productName,
            productSlug: it.productSlug,
            variantDetails: it.variantDetails ?? null,
            quantity: it.quantity,
            price: it.price,
            total: it.total,
            createdAt: new Date(),
          }))
        ),
      ]);
    } catch (error) {
      // Order numbers are unique, so a repeated request ends up here.
      const first = await getOrderByNumber(orderNumber);
      if (!first) throw error;
      return { order: first, isNew: false };
    }

    const order = row as unknown as StoredOrder;
    return { order: { ...order, items: payload.items }, isNew: true };
  }

  return changeFile(FILE, async () => {
    const file = await loadFile();
    const first = file.orders.find((o) => o.orderNumber === orderNumber);
    if (first) return { order: first, isNew: false };
    const nowTs = now();
    const newOrder: StoredOrder = {
      id: file.nextId++,
      orderNumber,
      guestName: payload.guestName ?? null,
      guestEmail: payload.guestEmail ?? null,
      guestPhone: payload.guestPhone ?? null,
      shippingAddress: payload.shippingAddress,
      subtotal: payload.subtotal,
      shippingCost: payload.shippingCost,
      discountAmount: payload.discountAmount ?? 0,
      total: payload.total,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      paymentMethod: payload.paymentMethod ?? null,
      createdAt: nowTs,
      updatedAt: nowTs,
      items: payload.items,
    };
    file.orders.unshift(newOrder);
    await saveFile(file);
    return { order: newOrder, isNew: true };
  });
}

/** Orders placed with an email or phone number that the customer has proved is theirs. */
export async function getOrdersForCustomer(contact: { email: string | null; phone: string | null }) {
  const email = contact.email?.toLowerCase() ?? null;
  const { phone } = contact;
  if (!email && !phone) return { orders: [], source: 'none' as const };

  if (isDatabaseConfigured && db) {
    const rows = await db.query.orders.findMany({
      where: or(
        email ? eq(sql`lower(${orders.guestEmail})`, email) : undefined,
        phone ? eq(orders.guestPhone, phone) : undefined
      ),
      orderBy: desc(orders.createdAt),
      with: { items: true },
    });
    return { orders: rows, source: 'database' as const };
  }

  const file = await loadFile();
  const list = file.orders
    .filter((o) => (email && o.guestEmail?.toLowerCase() === email) || (phone && o.guestPhone === phone))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return { orders: list, source: 'file' as const };
}

export async function getOrderById(orderId: number) {
  if (isDatabaseConfigured && db) {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    return order ?? null;
  }
  const file = await loadFile();
  return file.orders.find((o) => o.id === orderId) ?? null;
}

export async function getOrderByNumber(orderNumber: string) {
  const wanted = orderNumber.trim().toUpperCase();
  if (isDatabaseConfigured && db) {
    const order = await db.query.orders.findFirst({
      where: eq(sql`upper(${orders.orderNumber})`, wanted),
      with: { items: true },
    });
    return order ?? null;
  }
  const file = await loadFile();
  return file.orders.find((o) => o.orderNumber.toUpperCase() === wanted) ?? null;
}

export async function getOrderByRazorpayId(razorpayOrderId: string) {
  if (isDatabaseConfigured && db) {
    const [order] = await db.select().from(orders).where(eq(orders.razorpayOrderId, razorpayOrderId)).limit(1);
    return { order: order ?? null, source: 'database' as const };
  }
  const file = await loadFile();
  const order = file.orders.find((o) => o.razorpayOrderId === razorpayOrderId) ?? null;
  return { order, source: 'file' as const };
}

/** Cancels an order that nobody has paid or started to pack. Returns the order as it is afterwards. */
export async function cancelUnpaidOrder(orderId: number) {
  if (isDatabaseConfigured && db) {
    await db.update(orders)
      .set({ orderStatus: 'cancelled', updatedAt: new Date() })
      .where(and(eq(orders.id, orderId), eq(orders.orderStatus, 'pending'), eq(orders.paymentStatus, 'pending')));
    return getOrderById(orderId);
  }
  return changeFile(FILE, async () => {
    const file = await loadFile();
    const order = file.orders.find((o) => o.id === orderId) ?? null;
    if (order?.orderStatus === 'pending' && order.paymentStatus === 'pending') {
      order.orderStatus = 'cancelled';
      order.updatedAt = now();
      await saveFile(file);
    }
    return order;
  });
}

/** The money went back to the customer. This only writes it down: it does not move money. What is not sent yet is cancelled, so that nobody packs it. */
export async function markOrderRefunded(orderId: number) {
  if (isDatabaseConfigured && db) {
    await db.update(orders).set({
      paymentStatus: 'refunded',
      orderStatus: sql`CASE WHEN ${orders.orderStatus} IN ('pending', 'processing') THEN 'cancelled' ELSE ${orders.orderStatus} END`,
      updatedAt: new Date(),
    }).where(eq(orders.id, orderId));
    return;
  }
  await changeFile(FILE, async () => {
    const file = await loadFile();
    const order = file.orders.find((o) => o.id === orderId);
    if (!order) return;
    order.paymentStatus = 'refunded';
    if (order.orderStatus === 'pending' || order.orderStatus === 'processing') order.orderStatus = 'cancelled';
    order.updatedAt = now();
    await saveFile(file);
  });
}

/** "first" for the one call that changes it to paid, "again" when it was paid already, null when there is no such order. */
export async function markOrderPaid(orderId: number, updates: { razorpayOrderId?: string; razorpayPaymentId?: string }): Promise<"first" | "again" | null> {
  if (isDatabaseConfigured && db) {
    const changed = await db.update(orders).set({
      paymentStatus: 'completed',
      // Only a new order moves on. One that is already shipped, or cancelled, stays so.
      orderStatus: sql`CASE WHEN ${orders.orderStatus} = 'pending' THEN 'processing' ELSE ${orders.orderStatus} END`,
      razorpayOrderId: updates.razorpayOrderId,
      razorpayPaymentId: updates.razorpayPaymentId,
      updatedAt: new Date(),
    }).where(and(eq(orders.id, orderId), sql`${orders.paymentStatus} is distinct from 'completed'`)).returning({ id: orders.id });
    if (changed.length > 0) return "first";
    return (await getOrderById(orderId)) ? "again" : null;
  }

  return changeFile(FILE, async () => {
    const file = await loadFile();
    const order = file.orders.find((o) => o.id === orderId);
    if (!order) return null;
    if (order.paymentStatus === 'completed') return "again";
    order.paymentStatus = 'completed';
    if (order.orderStatus === 'pending') order.orderStatus = 'processing';
    order.razorpayOrderId = updates.razorpayOrderId;
    order.razorpayPaymentId = updates.razorpayPaymentId;
    order.updatedAt = now();
    await saveFile(file);
    return "first";
  });
}

/**
 * Links an order to its Razorpay order and returns the id that is linked. The first
 * link stays: a second Razorpay order for the same goods could be paid as well.
 */
export async function linkRazorpayOrder(orderId: number, razorpayOrderId: string): Promise<string | null> {
  if (isDatabaseConfigured && db) {
    await db.update(orders)
      .set({ razorpayOrderId, updatedAt: new Date() })
      .where(and(eq(orders.id, orderId), isNull(orders.razorpayOrderId)));
    return (await getOrderById(orderId))?.razorpayOrderId ?? null;
  }
  return changeFile(FILE, async () => {
    const file = await loadFile();
    const order = file.orders.find((o) => o.id === orderId);
    if (!order) return null;
    if (!order.razorpayOrderId) {
      order.razorpayOrderId = razorpayOrderId;
      order.updatedAt = now();
      await saveFile(file);
    }
    return order.razorpayOrderId;
  });
}
