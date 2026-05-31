import { db, isDatabaseConfigured } from "@/lib/db";
import { orders, orderItems } from "@/lib/schema";
import { readJsonFile, writeJsonFile } from "@/lib/file-store";
import { eq, desc } from "drizzle-orm";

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
    const seeded = defaultOrders();
    await writeJsonFile(FILE, seeded);
    return seeded;
  }
  return data;
}

async function saveFile(data: OrdersFile) {
  await writeJsonFile(FILE, data);
}

export async function listOrders(options?: { status?: string; search?: string; limit?: number; offset?: number }) {
  if (isDatabaseConfigured && db) {
    const allOrders = await db.query.orders.findMany({
      limit: options?.limit ?? 50,
      offset: options?.offset ?? 0,
      orderBy: desc(orders.createdAt),
      with: { items: true },
    });
    let filtered = allOrders;
    if (options?.status && options.status !== "all") {
      filtered = filtered.filter((o) => o.orderStatus === options.status);
    }
    if (options?.search) {
      const q = options.search.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          (o.guestName || "").toLowerCase().includes(q) ||
          (o.guestEmail || "").toLowerCase().includes(q)
      );
    }
    return { orders: filtered, source: "database" as const };
  }

  const file = await loadFile();
  let list = [...file.orders];
  if (options?.status && options.status !== "all") {
    list = list.filter((o) => o.orderStatus === options.status);
  }
  if (options?.search) {
    const q = options.search.toLowerCase();
    list = list.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        (o.guestName || "").toLowerCase().includes(q) ||
        (o.guestEmail || "").toLowerCase().includes(q) ||
        o.shippingAddress.city.toLowerCase().includes(q)
    );
  }
  const offset = options?.offset ?? 0;
  const limit = options?.limit ?? 50;
  return { orders: list.slice(offset, offset + limit), source: "file" as const };
}

export async function updateOrderStatus(orderId: number, status: string) {
  if (isDatabaseConfigured && db) {
    await db.update(orders)
      .set({ orderStatus: status as typeof orders.$inferInsert.orderStatus, updatedAt: new Date() })
      .where(eq(orders.id, orderId));
    return true;
  }

  const file = await loadFile();
  const order = file.orders.find((o) => o.id === orderId);
  if (!order) return false;
  order.orderStatus = status;
  order.updatedAt = now();
  await saveFile(file);
  return true;
}

export async function deleteOrder(orderId: number) {
  if (isDatabaseConfigured && db) {
    await db.delete(orders).where(eq(orders.id, orderId));
    return true;
  }
  const file = await loadFile();
  const before = file.orders.length;
  file.orders = file.orders.filter((o) => o.id !== orderId);
  if (file.orders.length === before) return false;
  await saveFile(file);
  return true;
}

// Create a new order (DB if configured, otherwise file-backed)
export async function createOrder(payload: {
  guestName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  shippingAddress: StoredOrder['shippingAddress'];
  subtotal: number;
  shippingCost: number;
  total: number;
  paymentMethod?: string | null;
  items: StoredOrderItem[];
}) {
  console.log(`[Orders] Creating order for ${payload.guestEmail} with total ${payload.total}`);
  
  if (isDatabaseConfigured && db) {
    try {
      const [row] = await db.insert(orders).values({
        orderNumber: `VN-${Date.now()}`,
        guestName: payload.guestName ?? null,
        guestEmail: payload.guestEmail ?? null,
        guestPhone: payload.guestPhone ?? null,
        shippingAddress: payload.shippingAddress,
        subtotal: payload.subtotal,
        shippingCost: payload.shippingCost,
        discountAmount: 0,
        total: payload.total,
        paymentStatus: 'pending',
        orderStatus: 'pending',
        paymentMethod: payload.paymentMethod ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).returning();

      const order = row as unknown as StoredOrder & { id: number };
      console.log(`[Orders] Created DB order ${order.id} with number ${order.orderNumber}`);

      // insert items
      for (const it of payload.items) {
        await db.insert(orderItems).values({
          orderId: order.id,
          productId: null,
          variantId: null,
          productName: it.productName,
          productSlug: it.productSlug,
          variantDetails: it.variantDetails ?? null,
          quantity: it.quantity,
          price: it.price,
          total: it.total,
          createdAt: new Date(),
        });
      }

      return { order: { ...order, items: payload.items }, source: 'database' as const };
    } catch (err) {
      console.warn('[Orders] DB insert failed, falling back to file persistence:', err);
      // fall through to file-backed creation
    }
  }

  const file = await loadFile();
  const id = file.nextId++;
  const orderNumber = `VN-${String(id).padStart(4, '0')}`;
  const nowTs = now();
  const newOrder: StoredOrder = {
    id,
    orderNumber,
    guestName: payload.guestName ?? null,
    guestEmail: payload.guestEmail ?? null,
    guestPhone: payload.guestPhone ?? null,
    shippingAddress: payload.shippingAddress,
    subtotal: payload.subtotal,
    shippingCost: payload.shippingCost,
    discountAmount: 0,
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
  console.log(`[Orders] Created file order ${id} with number ${orderNumber}`);
  return { order: newOrder, source: 'file' as const };
}

export async function getOrdersByEmail(email: string) {
  console.log('[Orders Persistence] Fetching orders for email:', email);
  
  if (isDatabaseConfigured && db) {
    const rows = await db.query.orders.findMany({
      where: (orders) => eq(orders.guestEmail, email),
      orderBy: desc(orders.createdAt),
      with: { items: true },
    });
    console.log('[Orders Persistence] DB found orders:', rows.length);
    return { orders: rows, source: 'database' as const };
  }

  const file = await loadFile();
  console.log('[Orders Persistence] File has total orders:', file.orders.length);
  
  const list = file.orders
    .filter((o) => {
      const matches = o.guestEmail?.toLowerCase() === email.toLowerCase();
      if (matches) {
        console.log('[Orders Persistence] Matched order:', o.orderNumber, 'email:', o.guestEmail);
      }
      return matches;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  console.log('[Orders Persistence] File found matching orders:', list.length);
  return { orders: list, source: 'file' as const };
}

export async function getOrderByRazorpayId(razorpayOrderId: string) {
  if (isDatabaseConfigured && db) {
    try {
      // Use simple select instead of query builder with relations
      const rows = await db.select().from(orders).where(eq(orders.razorpayOrderId, razorpayOrderId)).limit(1);
      const order = rows[0] || null;
      
      if (order) {
        // Fetch items separately
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
        return { order: { ...order, items }, source: 'database' as const };
      }
      
      return { order: null, source: 'database' as const };
    } catch (error) {
      console.error('[Orders Persistence] DB query error:', error);
      // Fall through to file-based lookup
    }
  }
  const file = await loadFile();
  const order = file.orders.find((o) => o.razorpayOrderId === razorpayOrderId) ?? null;
  return { order, source: 'file' as const };
}

export async function markOrderPaid(orderId: number, updates: { razorpayOrderId?: string; razorpayPaymentId?: string }) {
  console.log(`[Orders] Marking order ${orderId} as paid with Razorpay order ${updates.razorpayOrderId}`);
  
  if (isDatabaseConfigured && db) {
    await db.update(orders).set({
      paymentStatus: 'completed',
      orderStatus: 'processing',
      razorpayOrderId: updates.razorpayOrderId,
      razorpayPaymentId: updates.razorpayPaymentId,
      updatedAt: new Date(),
    }).where(eq(orders.id, orderId));
    console.log(`[Orders] Successfully marked DB order ${orderId} as paid`);
    return true;
  }

  const file = await loadFile();
  const order = file.orders.find((o) => o.id === orderId);
  if (!order) {
    console.warn(`[Orders] Order ${orderId} not found in file`);
    return false;
  }
  order.paymentStatus = 'completed';
  order.orderStatus = 'processing';
  order.razorpayOrderId = updates.razorpayOrderId;
  order.razorpayPaymentId = updates.razorpayPaymentId;
  order.updatedAt = now();
  await saveFile(file);
  console.log(`[Orders] Successfully marked file order ${orderId} as paid`);
  return true;
}

export async function setOrderRazorpayId(orderId: number, razorpayOrderId: string) {
  if (isDatabaseConfigured && db) {
    await db.update(orders).set({ razorpayOrderId, updatedAt: new Date() }).where(eq(orders.id, orderId));
    return true;
  }
  const file = await loadFile();
  const order = file.orders.find((o) => o.id === orderId);
  if (!order) return false;
  order.razorpayOrderId = razorpayOrderId;
  order.updatedAt = now();
  await saveFile(file);
  return true;
}
