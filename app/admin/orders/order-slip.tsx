import Image from "next/image";
import { rupees } from "@/lib/format";
import { paymentWords } from "@/lib/order-stage";
import { SHOP } from "@/lib/shop-facts";
import { useShopRules } from "@/lib/use-shop-rules";
import { addressLines, customerOf, fees, placedOn, products, sizeOf, type Order } from "./order";

/**
 * The paper for the parcel. Only seen in print. It is not a tax invoice: that needs the shop's address,
 * its tax number and its food licence number, which the owner has not given yet.
 */
export function OrderSlip({ order }: { order: Order }) {
  const { email } = useShopRules();
  return (
    <div className="mx-auto hidden max-w-2xl p-8 text-base leading-relaxed text-black print:block">
      <div className="flex items-center justify-between gap-6 border-b border-black/20 pb-5">
        <div className="flex items-center gap-3">
          <Image src="/logo-mark.png" alt="" width={48} height={48} loading="eager" className="size-12 rounded-full" />
          <div><p className="font-heading text-2xl leading-tight">{SHOP.name}</p><p className="text-sm">{SHOP.url.replace("https://www.", "")} · {email}</p></div>
        </div>
        <div className="text-right text-sm"><p className="text-base font-semibold">Order {order.orderNumber}</p><p>{placedOn(order, { dateStyle: "long" })}</p></div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-8">
        <div><p className="text-sm font-semibold">Send to</p><p>{customerOf(order)}</p>{addressLines(order).map((line, index) => <p key={index}>{line}</p>)}{order.guestPhone && <p>{order.guestPhone}</p>}</div>
        <div><p className="text-sm font-semibold">Payment</p><p>{paymentWords(order)}</p></div>
      </div>
      <table className="mt-6 w-full text-left">
        <thead className="border-b border-black/20 text-sm"><tr><th className="py-2">Product</th><th className="py-2">Pack</th><th className="py-2 text-right">Packs</th><th className="py-2 text-right">Price</th></tr></thead>
        <tbody>
          {products(order).map((item) => <tr key={item.id} className="border-b border-black/10"><td className="py-2 pr-3">{item.productName}</td><td className="py-2 pr-3">{sizeOf(item)}</td><td className="py-2 text-right">{item.quantity}</td><td className="py-2 text-right">{rupees(item.total / 100)}</td></tr>)}
          {fees(order).map((fee) => <tr key={fee.id} className="border-b border-black/10"><td className="py-2" colSpan={3}>{fee.productName}</td><td className="py-2 text-right">{rupees(fee.total / 100)}</td></tr>)}
        </tbody>
      </table>
      <div className="mt-4 ml-auto w-64 space-y-1">
        {(order.discountAmount ?? 0) > 0 && <p className="flex justify-between"><span>Discount</span><span>−{rupees(order.discountAmount! / 100)}</span></p>}
        <p className="flex justify-between"><span>Delivery</span><span>{order.shippingCost ? rupees(order.shippingCost / 100) : "Free"}</span></p>
        <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{rupees(order.total / 100)}</span></p>
      </div>
      <p className="mt-10 border-t border-black/20 pt-4 text-sm">Thank you for your order. If anything is wrong, write to {email} with the order number.</p>
    </div>
  );
}
