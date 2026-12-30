/** ₹1,797 the Indian way. Takes rupees. */
export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/** "250 g", "1 kg" */
export function packSize({ weight, weightUnit }: { weight: number; weightUnit: string }) {
  return weightUnit === "g" && weight >= 1000 ? `${weight / 1000} kg` : `${weight} ${weightUnit}`;
}

/** 0 for packs sold by the piece. */
export const gramsOf = ({ weight, weightUnit }: { weight: number; weightUnit: string }) => (weightUnit === "kg" ? weight * 1000 : weightUnit === "g" ? weight : 0);

/** "250g", "1kg": a pack in a page address, as in /product/kashmiri-walnuts?pack=250g */
export const packId = (pack: { weight: number; weightUnit: string }) => packSize(pack).replace(" ", "").toLowerCase();

/** The price of 100 g, so packs can be compared. Null for packs sold by the piece. */
export function pricePer100g({ price, weight, weightUnit }: { price: number; weight: number; weightUnit: string }) {
  if (!weight) return null;
  if (weightUnit === "g") return Math.round((price / weight) * 100);
  return weightUnit === "kg" ? Math.round(price / weight / 10) : null;
}

/** "Walnuts" for "Kashmiri Walnuts (Akhrot)", where space is short and the picture says the rest. */
export const shortName = (name: string) => name.split(" (")[0].replace(/^(Kashmiri|Premium) /, "").replace(/^Dried Shahi /, "");

/** Rounded down, so it never promises more than the price keeps. */
export function percentOff({ price, compareAtPrice }: { price: number; compareAtPrice?: number }) {
  return compareAtPrice && compareAtPrice > price ? Math.floor((1 - price / compareAtPrice) * 100) : 0;
}
