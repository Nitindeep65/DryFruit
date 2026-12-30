"use client";

import { useEffect, useState } from "react";
import { BellRing, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { askAdmin } from "../admin-fetch";
import { send } from "../orders/use-orders";
import { Panel } from "../parts";

type State = "looking" | "impossible" | "blocked" | "off" | "on";
/** `others`: how many other devices get messages. */
type Seen = { state: State; others: number };

const isPossible = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
/** An iPad calls itself a Mac, but a Mac has no touch screen. */
const isApplePhone = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** What this browser has asked for so far. */
const subscription = async () => (isPossible() && (await navigator.serviceWorker.getRegistration("/admin"))?.pushManager.getSubscription()) || null;

async function look(): Promise<Seen> {
  const device = (await subscription())?.endpoint;
  const { isOn, others } = await askAdmin<{ isOn: boolean; others: number }>("/api/admin/alerts", send("POST", { device, onlyAsk: true }));
  if (!isPossible()) return { state: "impossible", others };
  if (Notification.permission === "denied") return { state: "blocked", others };
  return { state: isOn ? "on" : "off", others };
}

async function switchOn() {
  // First, because Safari allows the question only right after the press.
  if ((await Notification.requestPermission()) !== "granted") return false;
  await navigator.serviceWorker.register("/admin-alerts.js", { scope: "/admin" });
  const { pushManager } = await navigator.serviceWorker.ready;
  const { publicKey } = await askAdmin<{ publicKey: string }>("/api/admin/alerts");
  // One that was made with another key cannot be used again.
  await (await pushManager.getSubscription())?.unsubscribe();
  const made = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey }).catch(() => {
    throw new Error("This browser did not allow messages. Try again, or use Chrome.");
  });
  try {
    await askAdmin("/api/admin/alerts", send("POST", { device: made.endpoint }));
  } catch (error) {
    await made.unsubscribe();
    throw error;
  }
  return true;
}

async function switchOff() {
  const made = await subscription();
  if (!made) return;
  await askAdmin("/api/admin/alerts", send("DELETE", { device: made.endpoint }));
  await made.unsubscribe();
}

const sendTest = async () => askAdmin("/api/admin/alerts", send("POST", { device: (await subscription())?.endpoint }));
/** For a phone that was lost or sold, or a device that the owner does not know. */
const switchOthersOff = async () => askAdmin("/api/admin/alerts", send("DELETE", { allBut: (await subscription())?.endpoint ?? null }));

/** Messages about new orders, for the device that the owner holds. */
export function AlertsPanel() {
  const [{ state, others }, setSeen] = useState<Seen>({ state: "looking", others: 0 });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let current = true;
    look().catch((): Seen => ({ state: isPossible() ? "off" : "impossible", others: 0 })).then((seen) => { if (current) setSeen(seen); });
    return () => { current = false; };
  }, []);

  const change = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      if ((await work()) !== false) toast.success(done);
    } catch (error) {
      toast.error((error as Error).message);
    }
    // Also after a fault: this must never say that messages come when they do not.
    await look().then(setSeen, () => {});
    setBusy(false);
  };
  const first = "Switched on. The first message should be on your screen in a moment, as a test.";

  return (
    <Panel title="A message for each new order" text="On the phone or computer you are using now. It only says that an order has come in, without names or amounts.">
      {state === "looking" && <p role="status" className="text-base text-muted-foreground">Looking at this device…</p>}
      {state === "off" && <Button variant="cta" size="xl" disabled={busy} onClick={() => change(switchOn, first)}>{busy ? <Loader2 className="animate-spin" /> : <BellRing />} Switch on for this device</Button>}
      {state === "on" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="flex items-center gap-2 text-base text-walnut"><Check className="size-5 shrink-0 text-sage" aria-hidden="true" /> This device gets a message for each order.</p>
          <span className="flex flex-wrap gap-2">
            <Button variant="quiet" size="touch" disabled={busy} onClick={() => change(sendTest, "A test message is on its way.")}>Send a test</Button>
            <Button variant="quiet" size="touch" disabled={busy} onClick={() => change(switchOff, "Switched off for this device")}>Switch off</Button>
          </span>
        </div>
      )}
      {state === "blocked" && <p className="max-w-2xl text-base text-walnut">This browser blocks messages from the shop. Press the sign to the left of the website’s address, allow notifications, and load this page again.</p>}
      {state === "impossible" && (isApplePhone() ? (
        <ol className="max-w-2xl list-decimal space-y-1.5 pl-5 text-base text-walnut marker:text-earth">
          <li>Open this page in Safari, press the Share button and choose “Add to Home Screen”.</li>
          <li>Open ValleyNuts from your home screen and sign in there.</li>
          <li>Come back to Settings. The button to switch messages on is then here.</li>
        </ol>
      ) : <p className="text-base text-walnut">This browser cannot show messages. Open this page in Chrome, Edge or Firefox.</p>)}
      {others > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-sm text-muted-foreground">
          {others === 1 ? "One other device gets" : `${others} other devices get`} these messages too.
          <Button variant="link" size="touch" className="px-0" disabled={busy} onClick={() => change(switchOthersOff, "Switched off everywhere but here")}>Switch {others === 1 ? "it" : "them"} off</Button>
        </p>
      )}
    </Panel>
  );
}
