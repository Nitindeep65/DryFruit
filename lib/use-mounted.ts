import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

/** False on the server and while the page loads, true afterwards. For parts that only work in a browser, such as charts. */
export function useMounted() {
  return useSyncExternalStore(neverChanges, () => true, () => false);
}
