import { exportJWK, generateKeyPair, type JWK } from "jose";
import { readSetting, saveSetting } from "./settings";

/** The owner's devices that get a message about a new order, and the key that proves to their browsers that we sent it. */
type Saved = { key: JWK; devices: string[] };

export const MOST_DEVICES = 10;

/** Null while no device has asked for messages. */
export async function getAlertDevices(): Promise<Saved | null> {
  const { key, devices } = Object(await readSetting("alerts")) as Partial<Saved>;
  return key ? { key, devices: Array.isArray(devices) ? devices.filter((device) => typeof device === "string") : [] } : null;
}

/** Makes the key at the first use. A new key would silence every device, so it is never made twice. */
export async function getAlertKey(): Promise<JWK> {
  const saved = await getAlertDevices();
  if (saved) return saved.key;
  const { privateKey } = await generateKeyPair("ES256", { extractable: true });
  const key = await exportJWK(privateKey);
  await saveSetting("alerts", { key, devices: [] });
  return key;
}

/** The newest devices stay when there are too many. */
export async function addAlertDevice(device: string) {
  const key = await getAlertKey();
  const others = (await getAlertDevices())?.devices.filter((each) => each !== device) ?? [];
  await saveSetting("alerts", { key, devices: [device, ...others].slice(0, MOST_DEVICES) });
}

async function keepDevices(isKept: (device: string) => boolean) {
  const saved = await getAlertDevices();
  if (saved && !saved.devices.every(isKept)) await saveSetting("alerts", { ...saved, devices: saved.devices.filter(isKept) });
}
export const removeAlertDevices = (gone: string[]) => keepDevices((device) => !gone.includes(device));
/** For a phone that was lost or sold. */
export const removeOtherAlertDevices = (own: string | null) => keepDevices((device) => device === own);
