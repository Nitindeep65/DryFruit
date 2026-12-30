/**
 * The couriers to choose from, each with its page where a shopper types the number. Opened and checked on
 * 31 December 2026. Null: the page could not be checked, so the shop shows no link.
 */
export const COURIERS: { name: string; page: string | null }[] = [
  { name: "Delhivery", page: "https://www.delhivery.com/tracking" },
  { name: "Blue Dart", page: "https://www.bluedart.com/tracking" },
  { name: "DTDC", page: "https://www.dtdc.com/track-your-shipment/" },
  { name: "India Post", page: "https://www.indiapost.gov.in/" },
  { name: "Ekart", page: "https://www.ekartlogistics.in/track-order" },
  { name: "Xpressbees", page: null },
  { name: "Shadowfax", page: "https://www.shadowfax.in/track" },
  { name: "Trackon", page: "https://www.trackon.in/courier-tracking" },
];

export const courierPage = (name: string | null | undefined) => COURIERS.find((courier) => courier.name === name)?.page ?? null;

/** Who carries an order, and under which number. Both or none. */
export type Parcel = { courierName: string | null; trackingNumber: string | null };

/** Labels print the number in groups. Couriers' pages want it in one piece. */
export const cleanTrackingNumber = (text: string) => text.replace(/\s/g, "").toUpperCase();

/** What is wrong with a parcel, by the name of the field. Shoppers see both, so nothing odd gets in. */
export function findParcelErrors({ courierName, trackingNumber }: Record<keyof Parcel, unknown>): Partial<Record<keyof Parcel, string>> {
  if (courierName === null && trackingNumber === null) return {};
  return {
    ...(!(typeof courierName === "string" && /^[\p{L}\p{N}][\p{L}\p{N} .&'-]{1,39}$/u.test(courierName)) && { courierName: "Write the name of the courier." }),
    ...(!(typeof trackingNumber === "string" && /^[A-Z0-9-]{5,40}$/.test(trackingNumber)) && { trackingNumber: "Use only the letters and digits of the number, 5 or more." }),
  };
}
