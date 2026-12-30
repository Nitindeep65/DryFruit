/** First digits of a PIN code and the one state they belong to. Longer beginnings win. */
const BEGINNINGS: Record<string, string[]> = {
  Delhi: ["11"],
  Haryana: ["12", "13"],
  Punjab: ["141", "142", "143", "144", "145", "146", "147", "148", "15"],
  "Himachal Pradesh": ["17"],
  "Jammu & Kashmir": ["18", "190", "191", "192", "193"],
  Ladakh: ["194"],
  "Uttar Pradesh": ["20", "21", "22", "23", "27", "28"],
  Rajasthan: ["30", "31", "32", "33", "34"],
  Gujarat: ["36", "37", "38", "390", "391", "392", "393", "394", "395"],
  Maharashtra: ["400", "401", "402", "41", "42", "43", "44"],
  Goa: ["403"],
  "Madhya Pradesh": ["45", "46", "47", "48"],
  Chhattisgarh: ["49"],
  Telangana: ["500", "501", "502", "503", "504", "505", "506", "508", "509"],
  "Andhra Pradesh": ["51", "52", "53"],
  Karnataka: ["56", "57", "58", "59"],
  "Tamil Nadu": ["600", "601", "602", "603", "604", "606", "608", "61", "62", "63", "64"],
  Kerala: ["67", "68", "69"],
  "West Bengal": ["70", "71", "72", "73", "741", "742", "743"],
  Sikkim: ["737"],
  "Andaman & Nicobar Islands": ["744"],
  Odisha: ["75", "76", "77"],
  Assam: ["78"],
  "Arunachal Pradesh": ["790", "791", "792"],
  Meghalaya: ["793", "794"],
  Manipur: ["795"],
  Mizoram: ["796"],
  Nagaland: ["797", "798"],
  Tripura: ["799"],
};

/**
 * The state of a PIN code, to save the customer one field. Empty where the digits are shared
 * by two states (Uttarakhand, Bihar and Jharkhand, Chandigarh, Puducherry, Daman and others),
 * because a wrong guess is worse than an open field.
 */
export function stateOfPin(pin: string): string {
  if (!/^[1-9]\d{5}$/.test(pin)) return "";
  if (SHARED.some((start) => pin.startsWith(start))) return "";
  let best = "", length = 0;
  for (const [state, starts] of Object.entries(BEGINNINGS)) {
    for (const start of starts) if (pin.startsWith(start) && start.length > length) [best, length] = [state, start.length];
  }
  return best;
}

/** Small enclaves inside the beginnings above: Diu, Karaikal, Mahe, Lakshadweep and Yanam. */
const SHARED = ["3625", "3626", "609", "6733", "6825", "5334"];

/** Beginnings that belong to one large city. Checked against India Post's list on 30 December 2026. */
const CITIES: Record<string, string> = {
  110: "Delhi", 4000: "Mumbai", 4001: "Mumbai", 411: "Pune", 560: "Bengaluru", 600: "Chennai", 700: "Kolkata",
  500: "Hyderabad", 380: "Ahmedabad", 302: "Jaipur", 226: "Lucknow",
};

/** The city of a PIN code, for the largest cities only. Everywhere else the shopper writes it. */
export function cityOfPin(pin: string): string {
  if (!/^[1-9]\d{5}$/.test(pin)) return "";
  return CITIES[pin.slice(0, 4)] ?? CITIES[pin.slice(0, 3)] ?? "";
}
