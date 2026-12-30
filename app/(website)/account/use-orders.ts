import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth-context";

export interface OrderItem {
  id: number;
  productName: string;
  productSlug: string;
  quantity: number;
  price: number;
  total: number;
  variantDetails?: { weight: number; weightUnit: string; grade?: string } | null;
}

export interface Order {
  id: number;
  orderNumber: string;
  date: string;
  orderStatus: string;
  paymentStatus: string;
  total: number;
  subtotal: number;
  shippingCost: number;
  paymentMethod: string | null;
  shippingAddress: { line1: string; line2?: string; city: string; state: string; pincode: string; country: string };
  items: OrderItem[];
}

const POLL_MS = 10_000;
const NOTICE_MS = 5_000;

/** The signed-in customer's orders, loaded at once and then every 10 seconds. */
export function useOrders() {
  const { user, authHeaders } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const knownCount = useRef<number | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/orders/user", { headers: await authHeaders() });
      const data = await response.json();
      if (!data.success) {
        setError(data.error || "Failed to load orders");
        return;
      }
      const added = knownCount.current === null ? 0 : data.orders.length - knownCount.current;
      knownCount.current = data.orders.length;
      setOrders(data.orders);
      setError("");
      setLastRefresh(new Date());
      if (added > 0) {
        setNewOrdersCount(added);
        clearTimeout(noticeTimer.current);
        noticeTimer.current = setTimeout(() => setNewOrdersCount(0), NOTICE_MS);
      }
    } catch {
      setError("Network error — please try again");
    }
  }, [authHeaders]);

  useEffect(() => {
    if (!user) return;
    const first = setTimeout(load, 0);
    const interval = setInterval(load, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [user, load]);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return {
    orders: orders ?? [],
    /** True only until the first answer, so the list does not blink on every check. */
    loading: orders === null && !error,
    error,
    refreshing,
    refresh,
    lastRefresh,
    newOrdersCount,
  };
}
