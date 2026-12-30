"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ProductImage } from "@/components/site/product-image";
import { Container } from "@/components/site/section";
import { useAuth } from "@/lib/auth-context";
import { rupees } from "@/lib/format";
import { orderTotals } from "@/lib/pricing";
import { useCart, type CartItem } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { PaymentForm, PaymentMethod, ShippingForm, Step } from "./types";
import { usePlaceOrder } from "./use-place-order";
import { MessageScreen, ScreenTitle } from "./form-parts";
import { PaymentNotice } from "./payment-notice";
import { PlacedScreen } from "./placed-screen";
import { SuccessScreen } from "./success-screen";
import { ShippingStep, fieldId } from "./shipping-step";
import { PaymentStep } from "./payment-step";
import { PlaceOrder, ReviewDetails } from "./review-step";
import { OrderSidebar } from "./order-sidebar";

const STEPS: { id: Step; label: string; title: string }[] = [
  { id: "shipping", label: "Address", title: "Where should we deliver?" },
  { id: "payment", label: "Payment", title: "How would you like to pay?" },
  { id: "review", label: "Check and order", title: "Check your order" },
];

/** What is missing or wrong in the address, in the order of the fields. */
function findErrors(shipping: ShippingForm): Partial<ShippingForm> {
  const e: Partial<ShippingForm> = {};
  if (!shipping.firstName.trim()) e.firstName = "Enter your first name";
  if (!shipping.lastName.trim())  e.lastName  = "Enter your last name";
  if (!shipping.phone.trim() || shipping.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a mobile number with 10 digits";
  if (!shipping.email.trim() || !/\S+@\S+\.\S+/.test(shipping.email)) e.email = "Enter an email address, like name@email.com";
  if (!shipping.address.trim()) e.address = "Enter the house number, street and area";
  if (!shipping.pincode.trim() || !/^\d{6}$/.test(shipping.pincode)) e.pincode = "Enter the 6 digits of your PIN code";
  if (!shipping.city.trim())    e.city    = "Enter your city or town";
  if (!shipping.state)          e.state   = "Choose your state";
  return e;
}

/** Starts empty for each person, so nobody sees the address or receipt of whoever was signed in before. */
function CheckoutForUser() {
  const { user } = useAuth();
  return <Checkout key={user?.uid ?? "guest"} />;
}

export default function CheckoutPage() {
  return <Suspense fallback={<Loading />}><CheckoutForUser /></Suspense>;
}

function Loading() {
  return (
    <div role="status" className="flex min-h-[60svh] items-center justify-center gap-2 text-base text-muted-foreground">
      <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Loading checkout…
    </div>
  );
}

function Checkout() {
  const { user, loading, openAuth } = useAuth();
  const { items, getTotalPrice } = useCart();
  const { placeOrder, isProcessing, error: paymentError, soldOutMessage, placed, startAgain, unsettled } = usePlaceOrder(user?.uid);

  const [step, setStep]               = useState<Step>("shipping");
  /** False until the first change of step, so opening the page does not move the focus. */
  const [moved, setMoved]             = useState(false);
  // A coupon entered in the cart comes along in the address. It is checked again with every total.
  const fromCart = useSearchParams().get("coupon");
  const [seenFromCart, setSeenFromCart] = useState(fromCart);
  const [couponCode, setCouponCode]   = useState(fromCart);
  if (seenFromCart !== fromCart) {
    setSeenFromCart(fromCart);
    if (fromCart) setCouponCode(fromCart);
  }
  const [giftMessage, setGiftMessage] = useState("");
  const [giftWrap, setGiftWrap]       = useState(false);

  const [shipping, setShippingForm] = useState<ShippingForm>({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", landmark: "", city: "", state: "", pincode: "",
    saveAddress: false,
  });
  const [payment, setPayment] = useState<PaymentForm>({ method: "razorpay" });
  /** After the first try, an error stays until its field is right. */
  const [showErrors, setShowErrors] = useState(false);

  const subtotal    = getTotalPrice();
  // The server works out the same totals and refuses the order if they differ.
  const { coupon: activeCoupon, shippingFee, giftFee, codFee, discount, total } = orderTotals({
    subtotal,
    couponCode,
    giftWrap,
    cashOnDelivery: payment.method === "cod",
  });
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const stepIndex  = STEPS.findIndex(s => s.id === step);

  const goTo = (next: Step) => {
    setMoved(true);
    setStep(next);
  };

  const handleShippingNext = () => {
    const [firstWrong] = Object.keys(findErrors(shipping));
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) document.getElementById(fieldId(firstWrong))?.focus();
    else goTo("payment");
  };

  const handlePlaceOrder = () => {
    const contact = {
      name: `${shipping.firstName} ${shipping.lastName}`.trim(),
      email: shipping.email,
      phone: `+91${shipping.phone.replace(/\D/g, "").slice(-10)}`,
    };
    return placeOrder({
      cashOnDelivery: payment.method === "cod",
      contact,
      receipt: {
        items, shipping, payment,
        subtotal, shippingFee, giftFee, codFee, discount, total,
        couponCode: activeCoupon?.code,
      },
      request: {
        guestName: contact.name,
        guestEmail: contact.email,
        guestPhone: contact.phone,
        shippingAddress: {
          line1: shipping.address, line2: shipping.landmark || undefined,
          city: shipping.city, state: shipping.state,
          pincode: shipping.pincode, country: "India",
        },
        paymentMethod: payment.method,
        // Only what is being bought. The server looks up the prices.
        items: items.map(it => ({
          productSlug: it.product.slug,
          sku: it.variant.sku,
          weight: it.variant.weight,
          weightUnit: it.variant.weightUnit,
          quantity: it.quantity,
          subscriptionInterval: it.subscriptionInterval ?? null,
        })),
        couponCode: activeCoupon?.code,
        giftWrap,
        giftMessage: giftWrap ? giftMessage : undefined,
        expectedTotal: total,
      },
    });
  };

  if (loading) return <Loading />;

  if (!user) {
    return (
      <MessageScreen>
        <ScreenTitle announce={false}>Sign in to checkout</ScreenTitle>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Your order is kept in your account, so you can follow it and find it again. Your cart stays as it is.
        </p>
        {items.length > 0 && <CartAtAGlance items={items} total={total} />}
        <Button variant="cta" size="xl" onClick={openAuth} className="mt-7">Sign in to continue</Button>
        <Link href="/shop" className="mt-3 inline-flex min-h-11 items-center justify-center text-base font-semibold text-terracotta underline-offset-4 hover:underline">Continue shopping</Link>
      </MessageScreen>
    );
  }

  if (placed?.receipt) return <SuccessScreen {...placed.receipt} />;
  if (placed) return <PlacedScreen orderNumber={placed.orderNumber} paid={placed.paid} onContinue={items.length ? startAgain : undefined} />;

  const paymentNotice = unsettled && <PaymentNotice payment={unsettled} busy={isProcessing} />;

  if (items.length === 0) {
    return (
      <MessageScreen>
        <ScreenTitle announce={false}>Your cart is empty</ScreenTitle>
        {/* The last item can sell out during checkout, so say why the cart is empty. */}
        <p role={soldOutMessage ? "alert" : undefined} className="mt-3 text-base leading-relaxed text-muted-foreground">
          {soldOutMessage ? `${soldOutMessage}. We removed it from your cart, and you have not been charged.` : "Add something to it, then come back here to pay."}
        </p>
        {paymentNotice && <div className="mt-6">{paymentNotice}</div>}
        <Link href="/shop" className={cn(buttonVariants({ variant: paymentNotice ? "quiet" : "cta", size: "xl" }), "mt-7")}>Go to the shop</Link>
      </MessageScreen>
    );
  }

  const inFirstColumn = "min-w-0 lg:col-start-1";
  return (
    <Container className="max-w-xl py-6 sm:py-10 lg:max-w-7xl">
      {/* On a phone everything stands in the order it is read. On a wide screen the summary moves to the right. */}
      <div className="grid items-start gap-y-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_auto_1fr] lg:gap-x-12 xl:gap-x-20">
        <div className={cn(inFirstColumn, "lg:row-start-1")}>
          <Progress stepIndex={stepIndex} onBackTo={goTo} />
          <ScreenTitle key={step} announce={moved} className="mt-5">{STEPS[stepIndex].title}</ScreenTitle>
        </div>

        {step === "review" && (
          <div className={cn(inFirstColumn, "lg:row-start-2")}>
            <ReviewDetails shipping={shipping} payment={payment} onEditShipping={() => goTo("shipping")} onEditPayment={() => goTo("payment")} />
          </div>
        )}

        <OrderSidebar
          items={items} subtotal={subtotal} shippingFee={shippingFee}
          giftFee={giftFee} codFee={codFee} discount={discount} total={total}
          totalItems={totalItems} alwaysOpen={step === "review"}
          appliedCoupon={activeCoupon}
          onApplyCoupon={(coupon) => setCouponCode(coupon.code)} onRemoveCoupon={() => setCouponCode(null)}
          giftWrap={giftWrap} setGiftWrap={setGiftWrap}
          giftMessage={giftMessage} setGiftMessage={setGiftMessage}
          className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"
        />

        <div className={cn(inFirstColumn, step === "review" ? "lg:row-start-3" : "lg:row-start-2")}>
          {step !== "review" && paymentNotice && <div className="mb-6">{paymentNotice}</div>}
          {step === "shipping" && (
            <ShippingStep form={shipping} setForm={setShippingForm} errors={showErrors ? findErrors(shipping) : {}} onNext={handleShippingNext} />
          )}
          {step === "payment" && (
            <PaymentStep
              onNext={() => goTo("review")}
              onBack={() => goTo("shipping")}
              selectedMethod={payment.method}
              setSelectedMethod={(method: PaymentMethod) => setPayment({ method })}
              onlineTotal={total - codFee}
            />
          )}
          {step === "review" && (
            <PlaceOrder
              payment={payment} total={total}
              onBack={() => goTo("payment")} onPlace={handlePlaceOrder}
              isProcessing={isProcessing} paymentError={paymentError}
              paymentNotice={paymentNotice}
            />
          )}
        </div>
      </div>
    </Container>
  );
}

/** Before signing in: what is waiting, so nobody wonders if it is still there. */
function CartAtAGlance({ items, total }: { items: CartItem[]; total: number }) {
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <div className="mt-6 flex items-center gap-4 rounded-xl bg-sand p-3 pr-4">
      <span aria-hidden="true" className="flex -space-x-5">
        {items.slice(0, 3).map(({ product, variant }) => (
          <span key={`${product.id}-${variant.id}`} className="relative size-14 overflow-hidden rounded-lg bg-card ring-2 ring-sand">
            <ProductImage src={product.images?.[0]} alt="" category={product.category} sizes="56px" />
          </span>
        ))}
      </span>
      <span className="text-base text-walnut">{pieces} {pieces === 1 ? "item" : "items"}</span>
      <span className="ml-auto text-lg font-bold tabular-nums text-walnut">{rupees(total)}</span>
    </div>
  );
}

/** Where the shopper is. A finished step leads back to it. */
function Progress({ stepIndex, onBackTo }: { stepIndex: number; onBackTo: (step: Step) => void }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">Step {stepIndex + 1} of {STEPS.length}</p>
      <ol className="mt-1 grid grid-cols-3 gap-2">
        {STEPS.map(({ id, label }, index) => {
          const done = index < stepIndex;
          const name = <>{done && <Check className="size-4 shrink-0 text-sage" aria-hidden="true" />}{label}</>;
          const style = cn(
            "flex min-h-11 w-full items-center gap-1.5 border-t-2 text-left text-sm leading-tight",
            index <= stepIndex ? "border-walnut text-walnut" : "border-walnut/20 text-muted-foreground"
          );
          return (
            <li key={id} aria-current={index === stepIndex ? "step" : undefined} className={cn(index === stepIndex && "font-semibold")}>
              {done ? (
                <button type="button" onClick={() => onBackTo(id)} className={cn(style, "underline-offset-4 hover:underline")}>{name}<span className="sr-only">, done. Change it</span></button>
              ) : (
                <span className={style}>{name}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
