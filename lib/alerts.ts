import { importJWK, SignJWT, type JWK } from "jose";
import { after } from "next/server";
import { getAlertDevices, removeAlertDevices } from "@/lib/persistence/alert-devices";
import { isTooMany } from "@/lib/rate-limit";
import { safeError } from "@/lib/safe-error";
import { SHOP } from "@/lib/shop-facts";

/**
 * A message on the owner's phone or computer when an order is certain: placed with cash on delivery, or paid.
 * It goes through the push service of that device's browser (Google, Apple, Mozilla or Microsoft) and is empty:
 * no name, no amount, no number. The words are in public/admin-alerts.js, on the device itself.
 */

/** Only addresses of the browsers' own push services. Anything else would let a stolen sign-in use our server to call other places. */
const PUSH_SERVICES = [/^fcm\.googleapis\.com$/, /^([\w-]+\.)*push\.services\.mozilla\.com$/, /^([\w-]+\.)*push\.apple\.com$/, /^([\w-]+\.)*notify\.windows\.com$/];

export function isPushAddress(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1000 || !URL.canParse(value)) return false;
  const { protocol, host, username } = new URL(value);
  return protocol === "https:" && !username && PUSH_SERVICES.some((service) => service.test(host));
}

/** The public half of the key, as browsers take it: one byte 4, then x and y. */
export const publicKeyOf = ({ x, y }: JWK) =>
  Buffer.concat([Buffer.from([4]), Buffer.from(x!, "base64url"), Buffer.from(y!, "base64url")]).toString("base64url");

const TIMEOUT_MS = 8000;
/** A phone that is switched off gets the message when it is back, if that is within a day. */
const KEEP_S = 24 * 60 * 60;

/** "gone" when the owner has switched messages off in the browser. See RFC 8030 and RFC 8292. */
async function sendTo(device: string, key: JWK): Promise<"sent" | "gone" | "failed"> {
  try {
    const token = await new SignJWT()
      .setProtectedHeader({ alg: "ES256", typ: "JWT" })
      .setAudience(new URL(device).origin)
      .setSubject(SHOP.url)
      .setExpirationTime("12h")
      .sign(await importJWK(key, "ES256"));
    const { status } = await fetch(device, {
      method: "POST",
      headers: { TTL: String(KEEP_S), Urgency: "high", Authorization: `vapid t=${token}, k=${publicKeyOf(key)}` },
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (status === 404 || status === 410) return "gone";
    if (status < 300) return "sent";
    console.error(`[Alerts] ${new URL(device).host} answered ${status}`);
  } catch (error) {
    console.error("[Alerts] could not send a message:", safeError(error));
  }
  return "failed";
}

/** Sends one message to each device, or only to the one that is named. */
export async function sendAlerts(only?: string) {
  const saved = await getAlertDevices();
  if (!saved) return [];
  const devices = only ? saved.devices.filter((device) => device === only) : saved.devices;
  const results = await Promise.all(devices.map((device) => sendTo(device, saved.key)));
  await removeAlertDevices(devices.filter((_, index) => results[index] === "gone"));
  return results;
}

/** Made-up orders must not make the phone ring without end. All messages say the same, so nothing is lost. */
const MOST_IN_A_MINUTE = 5;

/** Tells the owner that an order has come in. After the answer to the shopper, so it can neither slow an order down nor stop it. */
export function alertOwner() {
  after(async () => {
    try {
      const hasDevices = Boolean((await getAlertDevices())?.devices.length);
      if (hasDevices && !isTooMany("alert", new Headers(), MOST_IN_A_MINUTE)) await sendAlerts();
    } catch (error) {
      console.error("[Alerts] could not tell the owner about an order:", safeError(error));
    }
  });
}
