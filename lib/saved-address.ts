/**
 * The delivery address that a shopper chose to keep, so the next order needs no typing.
 * It stays in this browser only, under the id of the account, and only after the box
 * "Remember this address" was ticked. Signing out removes it, because people share computers.
 */
export interface SavedAddress {
  name: string; email: string; phone: string;
  address: string; landmark: string; city: string; state: string; pincode: string;
}

const PREFIX = "valleynuts-address:";
const FIELDS: (keyof SavedAddress)[] = ["name", "email", "phone", "address", "landmark", "city", "state", "pincode"];

export function loadAddress(uid: string | undefined): SavedAddress | null {
  if (!uid) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(PREFIX + uid) ?? "null");
    if (!saved || FIELDS.some((field) => typeof saved[field] !== "string")) return null;
    return Object.fromEntries(FIELDS.map((field) => [field, saved[field]])) as unknown as SavedAddress;
  } catch {
    return null; // storage switched off, or something else wrote there
  }
}

export function saveAddress(uid: string | undefined, address: SavedAddress) {
  if (!uid) return;
  try {
    localStorage.setItem(PREFIX + uid, JSON.stringify(Object.fromEntries(FIELDS.map((field) => [field, address[field]]))));
  } catch {
    // Storage can be full or switched off. The order still works, it is only not remembered.
  }
}

/** Forgets the address of one account. */
export function forgetAddress(uid: string | undefined) {
  if (!uid) return;
  try {
    localStorage.removeItem(PREFIX + uid);
  } catch {
    // Nothing can be stored here, so nothing is left behind.
  }
}

/** Forgets every address on this device except that of the person who is signed in now, if anybody is. */
export function forgetOtherAddresses(uid?: string) {
  try {
    for (const name of Object.keys(localStorage)) {
      if (name.startsWith(PREFIX) && name !== PREFIX + uid) localStorage.removeItem(name);
    }
  } catch {
    // Nothing can be stored here, so nothing is left behind.
  }
}
