import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Stage } from "@/lib/order-stage";
import { askAdmin } from "../admin-fetch";
import { useToPack } from "../to-pack";
import { useFresh } from "../use-fresh";
import type { Order, OrderList } from "./order";

export const send = (method: string, body?: object): RequestInit => ({ method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });

/** The server gives 50 orders at a time, or up to 500 when asked. */
const MOST = 500;
/** The list of all orders as it was last seen, so that it shows at once when the page is opened again. */
let kept: OrderList | null = null;
type Wanted = { stage: Stage | null; search: string };
const ask = (wanted: Wanted, page: { offset?: number; limit?: number }) => askAdmin<OrderList>("/api/admin/orders", send("POST", { ...wanted, ...page }));

/** Older orders after newer ones. An order that comes in meanwhile moves the rest down, so one may be sent twice. */
function together(newer: Order[], older: Order[]) {
  const known = new Set(newer.map(({ id }) => id));
  return [...newer, ...older.filter(({ id }) => !known.has(id))];
}

/** Every order of the list, also those that are not on the screen. */
export async function allOrders(wanted: Wanted) {
  let orders: Order[] = [];
  for (let offset = 0; ; offset += MOST) {
    const page = await ask(wanted, { offset, limit: MOST });
    orders = together(orders, page.orders);
    if (!page.hasMore) return orders;
  }
}

/** The list for one stage and search, kept up to date. */
export function useOrders({ stage, search }: Wanted) {
  const [list, setList] = useState<OrderList | null>(() => (!stage && !search ? kept : null));
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(true);
  const turn = useRef(0);
  const isLoading = useRef(false);
  const shown = useRef(0);

  const load = useCallback(async ({ quiet, ...page }: { offset?: number; limit?: number; quiet?: boolean } = {}) => {
    // The minute's look must not push aside what the owner has just asked for.
    if (quiet && isLoading.current) return;
    const mine = ++turn.current;
    isLoading.current = true;
    setLoading(true);
    try {
      const answer = await ask({ stage, search }, page);
      if (mine !== turn.current) return; // something else was asked meanwhile
      if (!stage && !search && !page.offset) kept = answer;
      useToPack.getState().take(answer.counts);
      setList((now) => (page.offset && now ? { ...answer, orders: together(now.orders, answer.orders) } : answer));
      setProblem("");
    } catch (error) {
      if (mine !== turn.current) return;
      if (page.offset) toast.error((error as Error).message);
      // When the minute's look fails, the list that is on the screen is still worth more than a message.
      else if (!quiet) setProblem((error as Error).message);
    }
    isLoading.current = false;
    setLoading(false);
  }, [stage, search]);

  // What is on the screen now, for work that started before the owner chose another list.
  const newest = useRef(load);
  useEffect(() => {
    newest.current = load;
    // Wait for a pause in typing before asking the server.
    const timer = setTimeout(() => load(), search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);
  useEffect(() => {
    shown.current = list?.orders.length ?? 0;
  }, [list]);

  /** Reads the same orders again, older ones too if they were opened. */
  const again = useCallback(() => newest.current({ limit: Math.min(shown.current, MOST) }), []);
  useFresh(useCallback(() => newest.current({ limit: Math.min(shown.current, MOST), quiet: true }), []));

  return {
    list, problem, loading, again,
    older: () => load({ offset: shown.current }),
  };
}
