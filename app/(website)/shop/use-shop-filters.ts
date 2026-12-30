import { useSearchParams } from "next/navigation";
import { GROUPS, NO_FILTERS, ORIGINS, PRICES, SORTS, type ShopFilters } from "./filters";

const LISTS = { category: GROUPS, price: PRICES, origin: ORIGINS };
type ListName = keyof typeof LISTS;

/** Unknown names and values in the address are ignored. */
function readFilters(query: Pick<URLSearchParams, "get" | "getAll">): ShopFilters {
  const list = (name: ListName) => query.getAll(name).filter((value) => LISTS[name].some(({ id }) => id === value));
  return {
    category: list("category"),
    price: list("price"),
    origin: list("origin"),
    search: (query.get("search") || query.get("q") || "").trim(),
    sort: SORTS.find(({ id }) => id === query.get("sort"))?.id ?? NO_FILTERS.sort,
  };
}

/**
 * The filters live only in the page address, so a menu link, a header search, Back
 * and reload all show the list they should.
 */
export const useShopFilters = () => readFilters(useSearchParams());

/** Changes the address without loading anything. The list follows it. */
export function changeFilters(change: (now: ShopFilters) => Partial<ShopFilters>) {
  const query = new URLSearchParams(window.location.search);
  const now = readFilters(query);
  const next = { ...now, ...change(now) };

  // "goal" and "label" are filters the shop no longer has.
  for (const name of ["q", "search", "sort", "goal", "label", ...Object.keys(LISTS)]) query.delete(name);
  for (const name of Object.keys(LISTS) as ListName[]) next[name].forEach((value) => query.append(name, value));
  if (next.search) query.set("search", next.search);
  if (next.sort !== NO_FILTERS.sort) query.set("sort", next.sort);

  window.history.replaceState(null, "", query.size ? `?${query}` : window.location.pathname);
}

export const toggleFilter = (name: ListName, id: string) =>
  changeFilters((now) => ({ [name]: now[name].includes(id) ? now[name].filter((other) => other !== id) : [...now[name], id] }));

export const clearFilters = () => changeFilters(() => NO_FILTERS);
