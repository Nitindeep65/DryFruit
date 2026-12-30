"use client";

import { Button } from "@/components/ui/button";
import { stateOfPin } from "@/lib/pin-state";
import { DELIVERY } from "@/lib/shop-facts";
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

export function ShippingStep({ form, setForm, errors, onNext }: {
  form: ShippingForm; setForm: (f: ShippingForm) => void;
  errors: Partial<ShippingForm>; onNext: () => void;
}) {
  const field = (name: Exclude<keyof ShippingForm, "saveAddress">) => ({
    id: fieldId(name),
    value: form[name],
    error: errors[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }),
  });

  // The PIN code tells the state in most of India. A state chosen by hand stays.
  const setPin = (pincode: string) => {
    const state = stateOfPin(pincode);
    const free = !form.state || form.state === stateOfPin(form.pincode);
    setForm({ ...form, pincode, ...(state && free && { state }) });
  };

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); onNext(); }} className="space-y-5">
      <div className="grid gap-x-4 gap-y-5 min-[360px]:grid-cols-2">
        <TextField {...field("firstName")} label="First name" autoComplete="given-name" placeholder="Rahul" />
        <TextField {...field("lastName")} label="Last name" autoComplete="family-name" placeholder="Sharma" />
      </div>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <TextField {...field("phone")} label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" hint="For the courier" />
        <TextField {...field("email")} label="Email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="rahul@email.com" />
      </div>
      <TextField {...field("address")} label="Address" autoComplete="address-line1" placeholder="House no., Street, Area" />
      <TextField {...field("landmark")} label="Landmark" optional autoComplete="address-line2" placeholder="Near the metro station" />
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

      <div className="pt-2">
        <Button type="submit" variant="cta" size="xl" className="w-full">Continue to payment</Button>
        <p className="mt-3 text-sm text-muted-foreground">Orders arrive in {DELIVERY.time}.</p>
      </div>
    </form>
  );
}
