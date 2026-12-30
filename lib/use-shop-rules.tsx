"use client";

import { createContext, useContext, useMemo } from "react";
import { deliveryTexts, DEFAULT_RULES, type ShopRules } from "./shop-rules";

const Rules = createContext<ShopRules>(DEFAULT_RULES);

/** Hands what the owner has set to every part of the shop. It stands in app/(website)/layout.tsx. */
export const ShopRulesProvider = ({ rules, children }: { rules: ShopRules; children: React.ReactNode }) => <Rules value={rules}>{children}</Rules>;

/** Fees, delivery and contact as the owner has set them. Only inside the shop's layout. */
export const useShopRules = () => useContext(Rules);

export function useDeliveryTexts() {
  const rules = useShopRules();
  return useMemo(() => deliveryTexts(rules), [rules]);
}
