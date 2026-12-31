import { useCallback, useEffect, useState } from "react";
import type { AdminReport } from "@/lib/sales-report";
import { askAdmin } from "./admin-fetch";
import { useFresh } from "./use-fresh";

export type Days = 7 | 30 | 90;
/** The last figures of each period, so that they show at once when the page is opened again. */
const kept = new Map<Days, State>();
type State = { report: AdminReport | null; problem: string; asked: Days | null; at: Date | null };

/**
 * The figures of the last days, read again every minute. While another period loads, the old figures stay
 * and `loading` is true. When a repeat fails, the old figures stay too, and `at` says how old they are.
 */
export function useReport(days: Days) {
  const [state, setState] = useState<State>(() => kept.get(days) ?? { report: null, problem: "", asked: null, at: null });
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    // Ignore a slow answer for a period that is no longer chosen.
    let current = true;
    askAdmin<{ data: AdminReport }>(`/api/admin/analytics?days=${days}`)
      .then(({ data }) => {
        const next: State = { report: data, problem: "", asked: days, at: new Date() };
        kept.set(days, next);
        if (current) setState(next);
      })
      .catch((error: Error) => current && setState((now) => (now.report && now.asked === days ? now : { report: null, problem: error.message, asked: days, at: null })));
    return () => {
      current = false;
    };
  }, [days, turn]);

  const reload = useCallback(() => setTurn((turn) => turn + 1), []);
  useFresh(reload);
  return { ...state, loading: state.asked !== days, reload };
}
