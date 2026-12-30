import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkPayment, payOrder, post, type Contact, type OrderRef, type PaymentStatus } from "@/lib/pay-order";
import { checkCoupon } from "@/lib/check-coupon";
import { visitSource } from "@/lib/count";
import { useCart, useProductStore, type CartItem } from "@/lib/store";
import type { CompletedOrder } from "./types";

interface OrderAttempt {
  /** Random. The server uses it to recognise a repeated request, and as proof that the order is ours. */
  key: string;
  /** Pack and quantity, to take them out of the cart. */
  lines: [string, number][];
  /** In rupees. */
  total: number;
}

/** An order that is being placed or paid. It must be settled before anything new is charged. */
interface OpenOrder extends OrderAttempt {
  /** Earlier orders that this one takes the place of. The server cancels them if nobody has paid. */
  replaces: OrderAttempt[];
  /** Fingerprint of what was ordered, for whom and how it is paid. */
  details: string;
  /** Missing until the server has answered. */
  ref?: OrderRef;
  /** Known only while the page stays open. */
  contact?: Contact;
  receipt?: NewOrder["receipt"];
}

/** The order is placed. There is no receipt for an earlier order, or after loading the page again. */
export interface PlacedOrder {
  orderNumber: string;
  paid: boolean;
  receipt?: CompletedOrder;
}

export interface NewOrder {
  /** The body for /api/orders/create */
  request: object;
  cashOnDelivery: boolean;
  contact: Contact;
  receipt: Omit<CompletedOrder, "orderNumber">;
}

/** Banks can still confirm a payment for 3 days. */
const KEEP_MS = 3 * 24 * 60 * 60 * 1000;
const CHECK_EVERY_MS = 10_000;

const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** Enough to see whether two orders are the same, without storing the address in them. */
function fingerprint(text: string) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 2654435761);
    b = Math.imul(b ^ text.charCodeAt(i), 1597334677);
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

const packId = (item: CartItem) => fingerprint([item.product.slug, item.variant.sku, item.subscriptionInterval ?? ""].join("/"));

function countPacks(items: CartItem[]) {
  const packs = new Map<string, number>();
  for (const item of items) packs.set(packId(item), (packs.get(packId(item)) ?? 0) + item.quantity);
  return [...packs].sort(([a], [b]) => a.localeCompare(b));
}

/** Leaves what was added to the cart after ordering. */
function takeFromCart(lines: OpenOrder["lines"]) {
  const ordered = new Map(lines);
  useCart.setState(({ items }) => ({
    items: items.flatMap((item) => {
      const taken = Math.min(ordered.get(packId(item)) ?? 0, item.quantity);
      ordered.set(packId(item), (ordered.get(packId(item)) ?? 0) - taken);
      return taken === item.quantity ? [] : [{ ...item, quantity: item.quantity - taken }];
    }),
  }));
}

// People share computers: each customer has their own record, without name, address or products.
const STORAGE_PREFIX = "valleynuts-open-order:";
const storageKey = (uid: string) => STORAGE_PREFIX + uid;

/** All tabs share the record. Undefined when the browser does not let us store anything. */
function loadOpenOrder(uid: string | undefined): OpenOrder | null | undefined {
  if (!uid) return null;
  try {
    for (const name of Object.keys(localStorage)) {
      if (!name.startsWith(STORAGE_PREFIX)) continue;
      const { savedAt } = JSON.parse(localStorage.getItem(name) ?? "{}");
      if (!(Date.now() - savedAt < KEEP_MS)) localStorage.removeItem(name);
    }
    return JSON.parse(localStorage.getItem(storageKey(uid)) ?? "null");
  } catch {
    return undefined;
  }
}

function saveOpenOrder(uid: string | undefined, order: OpenOrder | null) {
  if (!uid) return;
  try {
    if (!order) return localStorage.removeItem(storageKey(uid));
    const { key, replaces, details, lines, total, ref } = order;
    localStorage.setItem(storageKey(uid), JSON.stringify({ key, replaces, details, lines, total, ref, savedAt: Date.now() }));
  } catch {
    // Storage can be full or switched off. Everything else still works.
  }
}

/** Runs in one tab at a time, until its payment window is closed. False when another tab is busy. */
async function onlyHere(action: () => Promise<void>): Promise<boolean> {
  if (!navigator.locks) return action().then(() => true); // old browsers
  return navigator.locks.request("valleynuts-order", { ifAvailable: true }, async (lock) => {
    if (lock) await action();
    return Boolean(lock);
  });
}

/** Places orders and takes payments, and makes sure that nobody pays for the same goods twice. */
export function usePlaceOrder(uid: string | undefined) {
  const router = useRouter();
  const [openOrder, setOpenOrder] = useState<OpenOrder | null>(() => loadOpenOrder(uid) ?? null);
  /** Why the open order cannot be paid or replaced yet. "saved": found on loading the page, not checked yet. */
  const [waiting, setWaiting] = useState<"saved" | "processing" | "unknown" | "problem" | null>(openOrder?.ref ? "saved" : null);
  const [paymentId, setPaymentId] = useState<string>();
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [soldOutMessage, setSoldOutMessage] = useState("");

  const remember = useCallback((order: OpenOrder) => {
    setOpenOrder(order);
    saveOpenOrder(uid, order);
  }, [uid]);

  /** Another tab can have saved a newer order since. That one stays. */
  const forget = useCallback((order: OpenOrder) => {
    if (loadOpenOrder(uid)?.key === order.key) saveOpenOrder(uid, null);
    setOpenOrder(null);
  }, [uid]);

  const finish = useCallback((order: OpenOrder, { orderNumber }: OrderRef, paid: boolean) => {
    // Without the record, another tab has already emptied the cart for this order.
    const saved = loadOpenOrder(uid);
    if (saved === undefined || saved?.key === order.key) {
      useCart.persist?.rehydrate();
      takeFromCart(order.lines);
    }
    forget(order);
    setWaiting(null);
    setError("");
    setPlaced({ orderNumber, paid, receipt: order.receipt && { ...order.receipt, orderNumber } });
  }, [uid, forget]);

  /** Shows what is known about the open order's payment. */
  const settle = useCallback((order: OpenOrder, status: PaymentStatus, message = "") => {
    if (status === "paid" && order.ref) return finish(order, order.ref, true);
    if (status === "closed") forget(order);
    else setOpenOrder(order);
    setWaiting(status === "processing" || status === "unknown" || status === "problem" ? status : null);
    setError(message);
  }, [finish, forget]);

  const nothingArrived = "We have not received a payment for this order. You can pay now.";

  // Keeps asking, because a bank or a lost connection often comes back by itself.
  useEffect(() => {
    if (!openOrder?.ref || !waiting || waiting === "problem" || isProcessing) return;
    const { ref } = openOrder;
    let active = true;
    const look = async () => {
      const status = await checkPayment(ref, 1);
      if (active) settle(openOrder, status, status === "unpaid" && waiting !== "saved" ? nothingArrived : "");
    };
    if (waiting === "saved") look();
    const timer = setInterval(look, CHECK_EVERY_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [openOrder, waiting, isProcessing, settle]);

  /** Runs one action at a time, with the button showing that it is busy. */
  const busy = async (action: () => Promise<void>) => {
    setError("");
    setIsProcessing(true);
    try {
      await action();
    } catch (err) {
      console.error("Place order error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const busyOnlyHere = (action: () => Promise<void>) =>
    busy(async () => {
      if (!(await onlyHere(action))) {
        setError("You are already paying in another tab. Please finish or close that payment first.");
      }
    });

  const pay = async (order: OpenOrder, ref: OrderRef) => {
    const result = await payOrder(ref, order.contact ?? {}, `ValleyNuts order ${ref.orderNumber}`);
    setPaymentId(result.paymentId);
    settle(order, result.status, result.error || "Payment failed. Please try again.");
  };

  const placeOrder = ({ request, cashOnDelivery, contact, receipt }: NewOrder) =>
    busyOnlyHere(async () => {
      const lines = countPacks(receipt.items);
      useCart.persist?.rehydrate();
      if (JSON.stringify(countPacks(useCart.getState().items)) !== JSON.stringify(lines)) {
        return setError("Your cart was changed in another tab. Please check it and try again.");
      }

      const details = fingerprint(JSON.stringify(request));
      const saved = loadOpenOrder(uid);
      // Another tab can have started a newer one. The saved copy has no receipt.
      let earlier = saved && saved.key !== openOrder?.key ? saved : openOrder;
      const same = earlier?.details === details;
      // The full receipt is only for what the customer has just asked for.
      if (earlier) earlier = { ...earlier, contact, receipt: same ? receipt : undefined };
      let closed = false;
      if (earlier?.ref) {
        const status = await checkPayment(earlier.ref);
        if (status !== "unpaid" && status !== "closed") return settle(earlier, status);
        closed = status === "closed";
        // The same order can be paid only once, so trying it again is safe.
        if (same && !closed) {
          remember(earlier);
          return pay(earlier, earlier.ref);
        }
      }

      const draft: OpenOrder =
        earlier && same && !closed
          ? earlier // its answer got lost: ask for the same order again
          : {
              key: newKey(), details, lines, total: receipt.total, contact, receipt,
              replaces: earlier ? [...earlier.replaces, { key: earlier.key, lines: earlier.lines, total: earlier.total }].slice(-5) : [],
            };
      remember(draft);

      let created;
      try {
        created = (await post("/api/orders/create", { ...request, key: draft.key, replaces: draft.replaces.map(({ key }) => key), cameFrom: visitSource() })).data;
      } catch {
        return setError("The shop did not answer. Please try again. Your order will not be placed twice.");
      }
      const standing = draft.replaces.find(({ key }) => key === created.earlier?.key);
      if (standing) {
        const { orderId, orderNumber, status } = created.earlier;
        const found: OpenOrder = { ...standing, replaces: [], details: earlier?.key === standing.key ? earlier.details : "", ref: { orderId, orderNumber } };
        remember(found);
        return status === "placed" ? finish(found, { orderId, orderNumber }, false) : settle(found, status);
      }
      if (!created.success) {
        if (created.code === "ORDER_CLOSED") forget(draft);
        if (created.code === "COUPON") useCart.getState().setCoupon(null);
        // The shop's fees come with the page, and the owner may have changed them.
        if (created.code === "CART_CHANGED") router.refresh();
        // The saved cart is out of date: load current prices so the new total shows.
        if (created.code === "CART_CHANGED" && (await useProductStore.getState().fetchProducts())) {
          useCart.getState().syncWithProducts(useProductStore.getState().products);
          // The owner may have changed what the code takes off. With the old value every new try would be refused.
          const { coupon, setCoupon, getTotalPrice } = useCart.getState();
          if (coupon) {
            const found = await checkCoupon(coupon.code, getTotalPrice());
            // A code that could not be looked up stays. The order looks it up again.
            if (found.coupon || !found.isUnsure) setCoupon(found.coupon);
            if (!found.coupon && !found.isUnsure) created.error = `${found.error}. We took the coupon off. ${created.error}`;
          }
          if (!useCart.getState().items.length) setSoldOutMessage(created.error);
        }
        return setError(created.error || "Failed to create order");
      }

      const ref = { orderId: created.orderId, orderNumber: created.orderNumber };
      const order = { ...draft, replaces: [], ref };
      remember(order);
      if (cashOnDelivery) return finish(order, ref, false);
      await pay(order, ref);
    });

  const { ref } = openOrder ?? {};
  return {
    placeOrder,
    isProcessing,
    error,
    soldOutMessage,
    placed,
    /** Leaves the "paid" screen to order something else. */
    startAgain: () => setPlaced(null),
    /** Set while a payment may still arrive. Nothing new can be charged until it is clear. */
    unsettled: openOrder && ref && waiting && waiting !== "saved"
      ? {
          orderNumber: ref.orderNumber,
          total: openOrder.total,
          reason: waiting,
          paymentId,
          check: () => busy(async () => {
            const status = await checkPayment(ref);
            settle(openOrder, status, status === "unpaid" ? nothingArrived : "");
          }),
          payAgain: () => busyOnlyHere(() => pay(openOrder, ref)),
          startNew: () => settle(openOrder, "closed"),
        }
      : null,
  };
}

export type UnsettledPayment = NonNullable<ReturnType<typeof usePlaceOrder>["unsettled"]>;
