import { readJsonFile, writeJsonFile } from "@/lib/file-store";
import { SHOP } from "@/lib/shop-facts";

export type StoreSettings = {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  currency: string;
  timezone: string;
  language: string;
  freeShippingThreshold: number;
  standardShipping: number;
  expressShipping: number;
  enableUPI: boolean;
  enableCards: boolean;
  enableNetBanking: boolean;
  lowStockAlert: number;
  emailNotifications: boolean;
  smsNotifications: boolean;
  orderConfirmation: boolean;
  shippingUpdates: boolean;
  reviewAlerts: boolean;
  maintenanceMode: boolean;
  allowGuestCheckout: boolean;
  requireEmailVerification: boolean;
  twoFactorAuth: boolean;
  updatedAt: string;
};

const FILE = "settings.json";

export function defaultSettings(): StoreSettings {
  return {
    storeName: "ValleyNuts",
    storeEmail: SHOP.email,
    storePhone: "+91 98765 00000",
    storeAddress: "123 Business Park, Mumbai, Maharashtra 400001",
    currency: "INR",
    timezone: "Asia/Kolkata",
    language: "en",
    freeShippingThreshold: 499,
    standardShipping: 49,
    expressShipping: 99,
    enableUPI: true,
    enableCards: true,
    enableNetBanking: false,
    lowStockAlert: 10,
    emailNotifications: true,
    smsNotifications: false,
    orderConfirmation: true,
    shippingUpdates: true,
    reviewAlerts: true,
    maintenanceMode: false,
    allowGuestCheckout: true,
    requireEmailVerification: false,
    twoFactorAuth: false,
    updatedAt: new Date().toISOString(),
  };
}

export async function getSettings(): Promise<StoreSettings> {
  return readJsonFile(FILE, defaultSettings());
}

export async function saveSettings(partial: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getSettings();
  // Keep known settings of the right type only, so nothing else can be stored.
  const defaults = defaultSettings();
  const known = Object.fromEntries(
    Object.entries(partial).filter(
      ([key, value]) =>
        Object.hasOwn(defaults, key) && typeof value === typeof defaults[key as keyof StoreSettings]
    )
  );
  const next = { ...current, ...known, updatedAt: new Date().toISOString() };
  await writeJsonFile(FILE, next);
  return next;
}
