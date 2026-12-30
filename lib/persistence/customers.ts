import { db, isDatabaseConfigured } from "@/lib/db";
import { users, orders } from "@/lib/schema";
import { readJsonFile, writeJsonFile } from "@/lib/file-store";
import { eq, desc } from "drizzle-orm";

export type StoredCustomer = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  addressLine1: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
  lastOrder: string;
  status: "vip" | "active" | "new" | "inactive";
  createdAt: string;
  updatedAt: string;
};

type CustomersFile = { customers: StoredCustomer[]; nextId: number };

const FILE = "customers.json";

function now() {
  return new Date().toISOString();
}

function defaultCustomers(): CustomersFile {
  const base = [
    ["Rahul Sharma", "rahul.sharma@email.com", "+91 98765 43210", "Mumbai", 12, 15480, "2023-08-15", "2024-01-15", "vip"],
    ["Priya Patel", "priya.patel@email.com", "+91 98765 43211", "Delhi", 8, 12450, "2023-09-20", "2024-01-15", "active"],
    ["Amit Kumar", "amit.kumar@email.com", "+91 98765 43212", "Bangalore", 5, 6750, "2023-11-10", "2024-01-14", "active"],
    ["Sneha Gupta", "sneha.gupta@email.com", "+91 98765 43213", "Pune", 15, 21800, "2023-06-05", "2024-01-14", "vip"],
    ["Vikram Singh", "vikram.singh@email.com", "+91 98765 43214", "Jaipur", 3, 4200, "2023-12-25", "2024-01-13", "active"],
    ["Neha Reddy", "neha.reddy@email.com", "+91 98765 43215", "Hyderabad", 1, 399, "2024-01-10", "2024-01-13", "new"],
    ["Arjun Mehta", "arjun.mehta@email.com", "+91 98765 43216", "Chennai", 7, 9800, "2023-10-01", "2024-01-16", "active"],
    ["Kavya Nair", "kavya.nair@email.com", "+91 98765 43217", "Kochi", 20, 28500, "2023-04-12", "2024-01-16", "vip"],
  ] as const;

  return {
    nextId: base.length + 1,
    customers: base.map((row, i) => ({
      id: i + 1,
      name: row[0],
      email: row[1],
      phone: row[2],
      addressLine1: "—",
      city: row[3],
      state: "India",
      pincode: null,
      totalOrders: row[4],
      totalSpent: row[5],
      joinedDate: row[6],
      lastOrder: row[7],
      status: row[8] as StoredCustomer["status"],
      createdAt: now(),
      updatedAt: now(),
    })),
  };
}

async function loadFile(): Promise<CustomersFile> {
  const data = await readJsonFile<CustomersFile | null>(FILE, null as unknown as CustomersFile);
  if (!data?.customers?.length) {
    // Made-up examples are for local development only. A live shop starts empty.
    if (process.env.NODE_ENV === "production") return data ?? { ...defaultCustomers(), customers: [] };
    const seeded = defaultCustomers();
    await writeJsonFile(FILE, seeded);
    return seeded;
  }
  return data;
}

async function saveFile(data: CustomersFile) {
  await writeJsonFile(FILE, data);
}

export async function listCustomers() {
  if (isDatabaseConfigured && db) {
    const userRows = await db.select().from(users).orderBy(desc(users.createdAt));
    const orderRows = await db.select().from(orders);

    // Map to aggregate orders by email
    const emailAggregates: Record<string, {
      totalOrders: number;
      totalSpent: number;
      lastOrderDate: Date | null;
      firstOrderDate: Date | null;
    }> = {};

    for (const o of orderRows) {
      const email = o.guestEmail?.toLowerCase() || "";
      if (!email) continue;
      if (!emailAggregates[email]) {
        emailAggregates[email] = {
          totalOrders: 0,
          totalSpent: 0,
          lastOrderDate: null,
          firstOrderDate: null,
        };
      }
      const agg = emailAggregates[email];
      agg.totalOrders += 1;
      agg.totalSpent += (o.total || 0) / 100; // total is in paise
      const orderDate = o.createdAt ? new Date(o.createdAt) : new Date();
      if (!agg.lastOrderDate || orderDate > agg.lastOrderDate) {
        agg.lastOrderDate = orderDate;
      }
      if (!agg.firstOrderDate || orderDate < agg.firstOrderDate) {
        agg.firstOrderDate = orderDate;
      }
    }

    const customers: StoredCustomer[] = [];
    const processedEmails = new Set<string>();

    // 1. Registered Users
    for (const u of userRows) {
      const email = u.email.toLowerCase();
      processedEmails.add(email);
      const agg = emailAggregates[email] || { totalOrders: 0, totalSpent: 0, lastOrderDate: null, firstOrderDate: null };
      
      let status: StoredCustomer["status"] = "new";
      if (agg.totalSpent >= 10000 || agg.totalOrders >= 5) {
        status = "vip";
      } else if (agg.totalOrders > 0) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        if (agg.lastOrderDate && agg.lastOrderDate >= thirtyDaysAgo) {
          status = "active";
        } else {
          status = "inactive";
        }
      }

      customers.push({
        id: u.id,
        name: u.name || u.email.split("@")[0],
        email: u.email,
        phone: u.phone,
        addressLine1: u.addressLine1,
        city: u.city,
        state: u.state,
        pincode: u.pincode,
        totalOrders: agg.totalOrders,
        totalSpent: agg.totalSpent,
        joinedDate: u.createdAt?.toISOString().slice(0, 10) || now().slice(0, 10),
        lastOrder: agg.lastOrderDate?.toISOString().slice(0, 10) || u.updatedAt?.toISOString().slice(0, 10) || now().slice(0, 10),
        status,
        createdAt: u.createdAt?.toISOString() || now(),
        updatedAt: u.updatedAt?.toISOString() || now(),
      });
    }

    // 2. Guest Customers
    let virtualId = 100000;
    for (const [email, agg] of Object.entries(emailAggregates)) {
      if (processedEmails.has(email)) continue;
      
      const representativeOrder = orderRows.find(o => o.guestEmail?.toLowerCase() === email);
      if (!representativeOrder) continue;

      let status: StoredCustomer["status"] = "new";
      if (agg.totalSpent >= 10000 || agg.totalOrders >= 5) {
        status = "vip";
      } else if (agg.totalOrders > 0) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        if (agg.lastOrderDate && agg.lastOrderDate >= thirtyDaysAgo) {
          status = "active";
        } else {
          status = "inactive";
        }
      }

      customers.push({
        id: virtualId++,
        name: representativeOrder.guestName || email.split("@")[0],
        email: email,
        phone: representativeOrder.guestPhone || null,
        addressLine1: representativeOrder.shippingAddress?.line1 || null,
        city: representativeOrder.shippingAddress?.city || null,
        state: representativeOrder.shippingAddress?.state || null,
        pincode: representativeOrder.shippingAddress?.pincode || null,
        totalOrders: agg.totalOrders,
        totalSpent: agg.totalSpent,
        joinedDate: agg.firstOrderDate?.toISOString().slice(0, 10) || now().slice(0, 10),
        lastOrder: agg.lastOrderDate?.toISOString().slice(0, 10) || now().slice(0, 10),
        status,
        createdAt: agg.firstOrderDate?.toISOString() || now(),
        updatedAt: agg.lastOrderDate?.toISOString() || now(),
      });
    }

    return { customers, source: "database" as const };
  }
  const file = await loadFile();
  return { customers: file.customers, source: "file" as const };
}

export async function createCustomer(body: Partial<StoredCustomer>) {
  if (!body.name || !body.email) throw new Error("Name and email are required");

  if (isDatabaseConfigured && db) {
    const [row] = await db.insert(users).values({
      email: body.email,
      name: body.name,
      phone: body.phone || null,
      addressLine1: body.addressLine1 || null,
      city: body.city || null,
      state: body.state || null,
      pincode: body.pincode || null,
    }).returning();
    return {
      customer: {
        id: row.id,
        name: row.name || body.name,
        email: row.email,
        phone: row.phone,
        addressLine1: row.addressLine1,
        city: row.city,
        state: row.state,
        pincode: row.pincode,
        totalOrders: 0,
        totalSpent: 0,
        joinedDate: now().slice(0, 10),
        lastOrder: now().slice(0, 10),
        status: "new" as const,
        createdAt: now(),
        updatedAt: now(),
      },
      source: "database" as const,
    };
  }

  const file = await loadFile();
  const customer: StoredCustomer = {
    id: file.nextId++,
    name: body.name,
    email: body.email,
    phone: body.phone || null,
    addressLine1: body.addressLine1 || null,
    city: body.city || null,
    state: body.state || null,
    pincode: body.pincode || null,
    totalOrders: body.totalOrders ?? 0,
    totalSpent: body.totalSpent ?? 0,
    joinedDate: body.joinedDate || now().slice(0, 10),
    lastOrder: body.lastOrder || now().slice(0, 10),
    status: body.status || "new",
    createdAt: now(),
    updatedAt: now(),
  };
  file.customers.unshift(customer);
  await saveFile(file);
  return { customer, source: "file" as const };
}

export async function updateCustomer(id: number, body: Partial<StoredCustomer>) {
  if (isDatabaseConfigured && db) {
    const [row] = await db.update(users)
      .set({
        name: body.name,
        email: body.email,
        phone: body.phone,
        addressLine1: body.addressLine1,
        city: body.city,
        state: body.state,
        pincode: body.pincode,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    if (!row) return null;
    return { customer: row, source: "database" as const };
  }

  const file = await loadFile();
  const idx = file.customers.findIndex((c) => c.id === id);
  if (idx < 0) return null;
  file.customers[idx] = { ...file.customers[idx], ...body, updatedAt: now() };
  await saveFile(file);
  return { customer: file.customers[idx], source: "file" as const };
}

export async function deleteCustomer(id: number) {
  if (isDatabaseConfigured && db) {
    await db.delete(users).where(eq(users.id, id));
    return true;
  }
  const file = await loadFile();
  const before = file.customers.length;
  file.customers = file.customers.filter((c) => c.id !== id);
  if (file.customers.length === before) return false;
  await saveFile(file);
  return true;
}
