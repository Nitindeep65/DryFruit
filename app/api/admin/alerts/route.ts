import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { isPushAddress, publicKeyOf, sendAlerts } from "@/lib/alerts";
import { addAlertDevice, getAlertDevices, getAlertKey, removeAlertDevices, removeOtherAlertDevices } from "@/lib/persistence/alert-devices";
import { safeError } from "@/lib/safe-error";

const fail = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

/** The key a browser needs before it can receive our messages. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return NextResponse.json({ success: true, publicKey: publicKeyOf(await getAlertKey()) });
  } catch (error) {
    console.error("[Alerts] could not read the key:", safeError(error));
    return fail("This does not work at the moment. Please try again.", 500);
  }
}

/** `{ device }` adds a device and sends it a message. `{ device, onlyAsk: true }` says whether it is on the list, and how many others are. */
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { device, onlyAsk } = Object(await request.json().catch(() => null));
  if (onlyAsk !== true && !isPushAddress(device)) return fail("This browser’s messages are not known to the shop. Try Chrome, Edge, Firefox or Safari.", 400);
  try {
    const devices = (await getAlertDevices())?.devices ?? [];
    const isKnown = devices.includes(device);
    if (onlyAsk === true) return NextResponse.json({ success: true, isOn: isKnown, others: devices.length - Number(isKnown) });
    await addAlertDevice(device);
    const [result] = await sendAlerts(device);
    if (result !== "sent") {
      // One that worked before stays: its service may only be busy. sendAlerts has already taken out one that is gone.
      if (!isKnown) await removeAlertDevices([device]);
      return fail("The message could not be sent to this device. Please try again.", 502);
    }
    return NextResponse.json({ success: true, isOn: true });
  } catch (error) {
    console.error("[Alerts] could not add a device:", safeError(error));
    return fail("This could not be saved. Please try again.", 500);
  }
}

/** `{ device }` gets no more messages. `{ allBut }` takes out every other device; null takes out all. */
export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { device, allBut } = Object(await request.json().catch(() => null));
  try {
    if (typeof device === "string") await removeAlertDevices([device]);
    else if (typeof allBut === "string" || allBut === null) await removeOtherAlertDevices(allBut);
    return NextResponse.json({ success: true, isOn: false });
  } catch (error) {
    console.error("[Alerts] could not remove a device:", safeError(error));
    return fail("This could not be saved. Please try again.", 500);
  }
}
