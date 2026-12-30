"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { GoogleSignIn } from "@/components/site/google-sign-in";
import { ProductImage } from "@/components/site/product-image";
import { Container } from "@/components/site/section";
import { useAuth } from "@/lib/auth-context";
import { rupees } from "@/lib/format";
import { orderTotals } from "@/lib/pricing";
import { forgetAddress, loadAddress, saveAddress } from "@/lib/saved-address";
import { DELIVERY } from "@/lib/shop-facts";
import { useCart, type CartItem } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { PaymentForm, ShippingForm } from "./types";
import { usePlaceOrder } from "./use-place-order";
import { AddressCard, AddressFields, fieldId, findErrors, mobileNumber } from "./address-part";
import { MessageScreen, ScreenTitle } from "./form-parts";
import { OrderSidebar } from "./order-sidebar";
import { PayBar } from "./pay-bar";
import { PaymentChoice } from "./payment-part";
import { PaymentNotice } from "./payment-notice";
import { PlacedScreen } from "./placed-screen";
import { SuccessScreen } from "./success-screen";

const FORM = "checkout-form";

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

/**
 * One page: where it goes, how it is paid, what is in it, and one button. What we know already is
 * filled in, and an address that was remembered shows as a card with nothing to type.
 */
function Checkout() {
  const { user, loading } = useAuth();
  const { items, getTotalPrice, setCouponCode: setCartCoupon } = useCart();
  const { placeOrder, isProcessing, error: paymentError, soldOutMessage, placed, startAgain, unsettled } = usePlaceOrder(user?.uid);

  // A coupon entered in the cart comes along in the address. It is checked again with every total.
  const fromCart = useSearchParams().get("coupon");
  const [seenFromCart, setSeenFromCart] = useState(fromCart);
  const [couponCode, setCouponCode]   = useState(fromCart);
  if (seenFromCart !== fromCart) {
    setSeenFromCart(fromCart);
    if (fromCart) setCouponCode(fromCart);
  }
  // The cart hears of a change too, so that a coupon that was taken out here does not come back.
  const changeCoupon = (code: string | null) => {
    setCouponCode(code);
    setCartCoupon(code);
  };
  const [giftMessage, setGiftMessage] = useState("");
  const [giftWrap, setGiftWrap]       = useState(false);

  const [remembered] = useState(() => loadAddress(user?.uid));
  const [shipping, setShipping] = useState<ShippingForm>(() => ({
    name: remembered?.name ?? user?.displayName ?? "",
    // Orders are found again by the email of the account, so another one is asked for only if it has none.
    email: user?.email ?? remembered?.email ?? "",
    phone: remembered?.phone ?? user?.phoneNumber ?? "",
    address: remembered?.address ?? "", landmark: remembered?.landmark ?? "",
    city: remembered?.city ?? "", state: remembered?.state ?? "", pincode: remembered?.pincode ?? "",
    saveAddress: Boolean(remembered),
  }));
  const [typing, setTyping] = useState(() => !remembered || Object.keys(findErrors(shipping)).length > 0);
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

  const changeAddress = () => {
    setTyping(true);
    setTimeout(() => document.getElementById(fieldId("name"))?.focus(), 0); // the button that was pressed is gone
  };

  const handlePlaceOrder = (event: React.FormEvent) => {
    event.preventDefault();
    if (isProcessing || unsettled) return; // Enter in a field also sends the form
    const [firstWrong] = Object.keys(findErrors(shipping));
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) return document.getElementById(fieldId(firstWrong))?.focus();

    if (shipping.saveAddress) saveAddress(user?.uid, shipping);
    else forgetAddress(user?.uid);

    const contact = {
      name: shipping.name.trim(),
      email: shipping.email.trim(),
      phone: `+91${mobileNumber(shipping.phone)}`,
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
          One tap, no new password. Your order is kept in your account, so you can follow it and find it again. Your cart stays as it is.
        </p>
        {items.length > 0 && <CartAtAGlance items={items} total={total} />}
        <GoogleSignIn main className="mt-7" />
        <Link href="/shop" className="mt-3 inline-flex min-h-11 items-center justify-center text-base font-semibold text-terracotta underline-offset-4 hover:underline">Continue shopping</Link>
      </MessageScreen>
    );
  }

  if (placed?.receipt) return <SuccessScreen {...placed.receipt} />;
  if (placed) return <PlacedScreen orderNumber={placed.orderNumber} paid={placed.paid} onContinue={items.length ? startAgain : undefined} />;

  const paymentNotice = unsettled && <InSight><PaymentNotice payment={unsettled} busy={isProcessing} /></InSight>;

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

  return (
    <Container className="max-w-xl pb-[calc(var(--buy-bar,0px)+2rem)] pt-6 sm:pt-10 lg:max-w-6xl lg:pb-14">
      <ScreenTitle announce={false}>Checkout</ScreenTitle>
      <p className="mt-2 text-base text-muted-foreground">Arrives in {DELIVERY.time}.</p>
      {paymentNotice && <div className="mt-6">{paymentNotice}</div>}

      <div className="mt-7 grid items-start gap-y-9 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-x-12 xl:gap-x-20">
        <div className="min-w-0">
          <form id={FORM} noValidate onSubmit={handlePlaceOrder} className="space-y-9">
            <Part number={1} title="Delivery address">
              {typing ? (
                <AddressFields form={shipping} setForm={setShipping} errors={showErrors ? findErrors(shipping) : {}} askEmail={!user.email} />
              ) : (
                <AddressCard address={shipping} onChange={changeAddress} />
              )}
            </Part>
            <Part number={2} title="How would you like to pay?">
              <PaymentChoice selected={payment.method} onSelect={(method) => setPayment({ method })} onlineTotal={total - codFee} />
            </Part>
          </form>
          {/* Not while an earlier payment may still arrive. */}
          {!unsettled && <PayBar form={FORM} total={total} cash={payment.method === "cod"} busy={isProcessing} error={paymentError} />}
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            By placing the order you agree to our{" "}
            <Link href="/terms" className="text-walnut underline underline-offset-4 hover:text-terracotta">terms</Link> and{" "}
            <Link href="/terms#privacy" className="text-walnut underline underline-offset-4 hover:text-terracotta">privacy policy</Link>.
          </p>
        </div>

        <OrderSidebar
          items={items} subtotal={subtotal} shippingFee={shippingFee}
          giftFee={giftFee} codFee={codFee} discount={discount} total={total}
          appliedCoupon={activeCoupon}
          onApplyCoupon={(coupon) => changeCoupon(coupon.code)} onRemoveCoupon={() => changeCoupon(null)}
          giftWrap={giftWrap} setGiftWrap={setGiftWrap}
          giftMessage={giftMessage} setGiftMessage={setGiftMessage}
          className="min-w-0 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto"
        />
      </div>
    </Container>
  );
}

function Part({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 flex items-center gap-3 font-heading text-2xl leading-tight text-walnut">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-walnut font-sans text-base font-semibold text-white">{number}</span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

/** Scrolls to what it holds when it appears. The button at the foot of the page may have been pressed far below it. */
function InSight({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: "center" }); // in braces: newer browsers return a promise, which an effect must not
  }, []);
  return <div ref={box}>{children}</div>;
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
