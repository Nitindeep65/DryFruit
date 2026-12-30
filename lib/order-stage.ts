/**
 * What an order means for the owner. Used by the orders page, the dashboard and the figures, so that
 * they all say the same.
 */
export type OrderState = { orderStatus: string | null; paymentStatus: string | null; paymentMethod: string | null };

export const STAGES = {
  new: "New",
  processing: "Packing",
  shipped: "Sent",
  delivered: "Delivered",
  unpaid: "Not paid",
  cancelled: "Cancelled",
} as const;
export type Stage = keyof typeof STAGES;

const isCash = ({ paymentMethod }: OrderState) => paymentMethod?.toLowerCase() === "cod";

/** Online orders whose money has not come are "unpaid": the shopper may have closed the payment window. */
export function stageOf(order: OrderState): Stage {
  const { orderStatus, paymentStatus } = order;
  if (orderStatus === "cancelled" || orderStatus === "refunded") return "cancelled";
  if (orderStatus === "processing" || orderStatus === "shipped" || orderStatus === "delivered") return orderStatus;
  return isCash(order) || paymentStatus === "completed" ? "new" : "unpaid";
}

/** Paid or cash on delivery, and not cancelled. */
export const isCertain = (stage: Stage) => stage !== "unpaid" && stage !== "cancelled";

/** Waits for the owner to pack and send it. */
export const isToPack = (order: OrderState) => ["new", "processing"].includes(stageOf(order));

/** Counts as money earned: paid or cash on delivery, not cancelled and not given back. */
export const isSale = (order: OrderState) =>
  stageOf(order) !== "cancelled" && order.paymentStatus !== "refunded" && (isCash(order) || order.paymentStatus === "completed");

/** Money that came for an order that was cancelled. */
export const needsRefundCheck = (order: OrderState) => stageOf(order) === "cancelled" && order.paymentStatus === "completed";

export function paymentWords(order: OrderState) {
  if (needsRefundCheck(order)) return "Paid, check refund";
  if (order.paymentStatus === "refunded") return "Refunded";
  if (order.paymentStatus === "completed") return isCash(order) ? "Paid in cash" : "Paid online";
  if (isCash(order)) return "Cash on delivery";
  return order.paymentStatus === "failed" ? "Payment failed" : "Not paid";
}

/** Gift wrap and the cash on delivery fee are kept as lines of the order. They are not products. */
export const FEES = ["gift-wrap", "cod-fee"];
export const isFee = (productSlug: string) => FEES.includes(productSlug);
