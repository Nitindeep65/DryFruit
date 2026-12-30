"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { cleanTrackingNumber, COURIERS, findParcelErrors, type Parcel } from "@/lib/couriers";
import { fieldStyle, TextField } from "../products/form-parts";
import type { Order } from "./order";

const OTHER = "other";
const options = [...COURIERS.map(({ name }) => ({ value: name, label: name })), { value: OTHER, label: "Another courier" }];

type Props = {
  order: Order;
  usualCourier: string | null;
  busy: boolean;
  /** Given while the order is being packed: sends it, with or without a number. */
  onSend?: (parcel: Parcel | null) => void;
  /** Changes the number of an order that is on its way. */
  onSave: (parcel: Parcel) => void;
};

/** Which courier has the parcel, and its number. The customer sees both on the tracking page. */
export function ParcelForm({ order, usualCourier, busy, onSend, onSave }: Props) {
  const start = order.courierName ?? usualCourier ?? "";
  const isKnown = start === "" || COURIERS.some(({ name }) => name === start);
  const [courier, setCourier] = useState(isKnown ? start : OTHER);
  const [otherName, setOtherName] = useState(isKnown ? "" : start);
  const [number, setNumber] = useState(order.trackingNumber ?? "");
  const [editing, setEditing] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  if (!onSend && order.trackingNumber && !editing) {
    return (
      <section>
        <h3 className="text-sm font-semibold text-muted-foreground">Parcel</h3>
        <p className="mt-1 text-walnut [overflow-wrap:anywhere]">{order.courierName}: <strong className="font-semibold">{order.trackingNumber}</strong></p>
        <Button variant="link" size="touch" className="-mb-2 px-0" onClick={() => setEditing(true)}>Change the number</Button>
      </section>
    );
  }

  const parcel = { courierName: (courier === OTHER ? otherName : courier).trim(), trackingNumber: cleanTrackingNumber(number) };
  // Sending without a number is fine, and so is taking a wrong one off again.
  const isLeftOut = !parcel.trackingNumber && Boolean(onSend || order.trackingNumber);
  const found = isLeftOut ? {} : findParcelErrors(parcel);
  const errors = showErrors ? found : {};

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setShowErrors(true);
    if (found.courierName) return document.getElementById(courier === OTHER ? "parcel-other" : "parcel-courier")?.focus();
    if (found.trackingNumber) return document.getElementById("parcel-number")?.focus();
    // An order that was sent before and came back to packing can hold an old number, which must go too.
    if (onSend && isLeftOut && !order.trackingNumber) onSend(null);
    else (onSend ?? onSave)(isLeftOut ? { courierName: null, trackingNumber: null } : parcel);
    setEditing(false);
  };

  return (
    <form noValidate onSubmit={submit}>
      <h3 className="text-sm font-semibold text-muted-foreground">Parcel</h3>
      <div className="mt-2 grid gap-x-3 gap-y-4 sm:grid-cols-2">
        <TextField id="parcel-courier" label="Courier" error={courier === OTHER ? undefined : errors.courierName && "Choose the courier."}>
          {(field) => <SelectField {...field} title="Courier" options={options} value={courier} onValueChange={setCourier} />}
        </TextField>
        {courier === OTHER && (
          <TextField id="parcel-other" label="Name of the courier" error={errors.courierName}>
            {(field) => <Input {...field} value={otherName} maxLength={40} autoComplete="off" onChange={(event) => setOtherName(event.target.value)} className={fieldStyle} />}
          </TextField>
        )}
        <TextField id="parcel-number" label="Tracking number" error={errors.trackingNumber} hint={onSend ? "The customer can then follow the parcel. You can also add it later." : undefined}>
          {(field) => <Input {...field} value={number} maxLength={60} autoComplete="off" autoCapitalize="characters" spellCheck={false} onChange={(event) => setNumber(event.target.value)} className={fieldStyle} />}
        </TextField>
      </div>
      <Button type="submit" variant={onSend ? "cta" : "quiet"} size="xl" disabled={busy} className={onSend ? "mt-4 h-13 w-full" : "mt-4"}>{onSend ? "Mark as sent" : "Save the number"}</Button>
    </form>
  );
}
