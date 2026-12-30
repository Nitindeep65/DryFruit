"use client";

import { useRef } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cityOfPin, stateOfPin } from "@/lib/pin-state";
import type { SavedAddress } from "@/lib/saved-address";
import type { ShippingForm } from "./types";
import { SelectField, TextField } from "./form-parts";

/** The states, with the short and older names that people type and that browsers save. */
const INDIAN_STATES = Object.entries({
  "Andaman & Nicobar Islands": ["AN"], "Andhra Pradesh": ["AP"], "Arunachal Pradesh": ["AR"], Assam: ["AS"], Bihar: ["BR"],
  Chandigarh: ["CH"], Chhattisgarh: ["CG", "CT"], "Dadra & Nagar Haveli and Daman & Diu": ["DH", "DN", "DD"],
  Delhi: ["DL", "New Delhi", "NCT of Delhi"], Goa: ["GA"], Gujarat: ["GJ"], Haryana: ["HR"], "Himachal Pradesh": ["HP"],
  "Jammu & Kashmir": ["JK"], Jharkhand: ["JH"], Karnataka: ["KA"], Kerala: ["KL"], Ladakh: ["LA"], Lakshadweep: ["LD"],
  "Madhya Pradesh": ["MP"], Maharashtra: ["MH"], Manipur: ["MN"], Meghalaya: ["ML"], Mizoram: ["MZ"], Nagaland: ["NL"],
  Odisha: ["OD", "OR", "Orissa"], Puducherry: ["PY", "Pondicherry"], Punjab: ["PB"], Rajasthan: ["RJ"], Sikkim: ["SK"],
  "Tamil Nadu": ["TN"], Telangana: ["TS", "TG"], Tripura: ["TR"], "Uttar Pradesh": ["UP"], Uttarakhand: ["UK", "UT", "Uttaranchal"],
  "West Bengal": ["WB"],
}).map(([name, also]) => ({ value: name, label: name, also }));

/** The id of a field on this page, so the first wrong one can get the focus. */
export const fieldId = (field: string) => `checkout-${field}`;

/** The 10 digits of an Indian mobile number, or nothing. People type or paste it with 0 or +91. */
export function mobileNumber(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

/** What is missing or wrong in the address, in the order of the fields. */
export function findErrors(form: SavedAddress): Partial<Record<keyof SavedAddress, string>> {
  const e: Partial<Record<keyof SavedAddress, string>> = {};
  if (!form.name.trim()) e.name = "Enter your full name";
  if (!mobileNumber(form.phone)) e.phone = "Enter a mobile number with 10 digits";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Enter an email address, like name@email.com";
  if (!/^[1-9]\d{5}$/.test(form.pincode)) e.pincode = "Enter the 6 digits of your PIN code";
  if (!form.city.trim()) e.city = "Enter your city or town";
  if (!form.state) e.state = "Choose your state";
  if (!form.address.trim()) e.address = "Enter the house number, street and area";
  return e;
}

/** The fields. The email is asked only from someone whose account has none. */
export function AddressFields({ form, setForm, errors, askEmail }: {
  form: ShippingForm; setForm: (f: ShippingForm) => void;
  errors: ReturnType<typeof findErrors>; askEmail: boolean;
}) {
  const field = (name: keyof SavedAddress) => ({
    id: fieldId(name),
    value: form[name],
    error: errors[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }),
  });

  // The PIN code tells the state in most of India and the city for the largest ones. What was written by hand
  // stays. What came from the PIN code before this one goes, also when the new one names no city or state.
  const lastPin = useRef(form.pincode); // the last complete one: while it is corrected there are fewer digits
  const setPin = (pincode: string) => {
    if (pincode.length < 6) return setForm({ ...form, pincode });
    const stateIsFree = !form.state || form.state === stateOfPin(lastPin.current);
    const cityIsFree = !form.city.trim() || form.city === cityOfPin(lastPin.current);
    lastPin.current = pincode;
    setForm({ ...form, pincode, ...(stateIsFree && { state: stateOfPin(pincode) }), ...(cityIsFree && { city: cityOfPin(pincode) }) });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <TextField {...field("name")} label="Full name" autoComplete="name" autoCapitalize="words" placeholder="Rahul Sharma" />
        <TextField {...field("phone")} label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" hint="Only for the delivery" />
      </div>
      {askEmail && (
        <TextField {...field("email")} label="Email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="rahul@email.com" />
      )}
      <div className="grid gap-x-4 gap-y-5 min-[360px]:grid-cols-2 sm:grid-cols-3">
        <TextField
          {...field("pincode")} onChange={({ target }) => setPin(target.value.replace(/\D/g, "").slice(0, 6))}
          label="PIN code" inputMode="numeric" autoComplete="postal-code" placeholder="400001"
        />
        <TextField {...field("city")} label="City" autoComplete="address-level2" placeholder="Mumbai" />
        <SelectField
          id={fieldId("state")} name="state" label="State" placeholder="Choose" options={INDIAN_STATES} autoComplete="address-level1"
          value={form.state} error={errors.state} onValueChange={(state) => setForm({ ...form, state })}
          className="min-[360px]:col-span-2 sm:col-span-1"
        />
      </div>
      <TextField {...field("address")} label="Address" autoComplete="address-line1" placeholder="House no., Street, Area" />
      <TextField {...field("landmark")} label="Landmark" optional autoComplete="address-line2" placeholder="Near the metro station" />
      <RememberAddress on={form.saveAddress} onChange={(saveAddress) => setForm({ ...form, saveAddress })} />
    </div>
  );
}

function RememberAddress({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base text-walnut">
      <Checkbox checked={on} onChange={(event) => onChange(event.target.checked)} />
      <span>
        Remember this address on this device
        <span className="block text-sm text-muted-foreground">Next time you only choose how to pay. Leave it off on a shared computer.</span>
      </span>
    </label>
  );
}

/** A remembered address, so there is nothing to type. */
export function AddressCard({ address, onChange }: { address: SavedAddress; onChange: () => void }) {
  return (
    <div className="relative rounded-xl border border-walnut/25 bg-card p-4 pr-24 text-base leading-relaxed text-muted-foreground [overflow-wrap:anywhere] sm:p-5 sm:pr-28">
      <p className="font-semibold text-walnut">{address.name}</p>
      <p>{address.address}{address.landmark ? `, ${address.landmark}` : ""}</p>
      <p>{address.city}, {address.state} {address.pincode}</p>
      <p>{address.phone}</p>
      <button type="button" onClick={onChange} className="absolute right-2 top-2 h-11 rounded-lg px-3 text-sm font-semibold text-terracotta underline underline-offset-4 sm:right-3 sm:top-3">
        Change<span className="sr-only"> the delivery address</span>
      </button>
    </div>
  );
}
