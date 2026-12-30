"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { DateField } from "@/components/ui/date-field";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { Switch } from "@/components/ui/switch";
import { cleanCode, couponLabel, findCouponErrors, type Coupon } from "@/lib/coupons";
import { todayInIndia } from "@/lib/festivals";
import { askAdmin } from "../admin-fetch";
import { send } from "../orders/use-orders";
import { Panel } from "../parts";
import { fieldStyle, TextField } from "../products/form-parts";

/** One change to the list. The server puts it together with what is saved now. */
type Change = { code: string | null; change: Partial<Coupon> | null };

const longDay = (day: string) => new Date(`${day}T00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The codes that take something off an order. */
export function CouponList({ coupons, used, onSaved }: { coupons: Coupon[]; used: Record<string, number>; onSaved: (coupons: Coupon[]) => void }) {
  const [open, setOpen] = useState<Coupon | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const today = todayInIndia();

  const save = async (coupon: Change, done: string) => {
    setBusy(true);
    try {
      onSaved((await askAdmin<{ coupons: Coupon[] }>("/api/admin/settings", send("PUT", { coupon }))).coupons);
      toast.success(done);
      return true;
    } catch (error) {
      toast.error((error as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title="Discount codes"
      text="Shoppers type a code in the cart or at the checkout. Anyone who knows a code can use it, and more than once."
      action={<Button variant="quiet" size="touch" onClick={() => setOpen("new")}><Plus /> New code</Button>}
    >
      {coupons.length === 0 ? <p className="text-base text-muted-foreground">There are no codes. Shoppers pay the full price.</p> : (
        <ul className="divide-y divide-border">
          {coupons.map((coupon) => {
            const { code, lastDay, isOn } = coupon;
            const hasEnded = lastDay !== null && lastDay < today;
            const orders = used[code] ?? 0;
            return (
              <li key={code} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold text-walnut [overflow-wrap:anywhere]">{code}</p>
                  <p className="text-sm text-muted-foreground">
                    {couponLabel(coupon)}. {lastDay && `${hasEnded ? "Ended on" : "Until"} ${longDay(lastDay)}. `}{orders === 0 ? "In no order yet." : `In ${orders} ${orders === 1 ? "order" : "orders"}, unpaid ones too.`}
                  </p>
                </div>
                <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 px-1 text-base text-walnut">
                  <Switch aria-label={`${code} can be used`} checked={isOn} disabled={busy} onCheckedChange={(on) => save({ code, change: { isOn: on } }, `${code} is ${on ? "on" : "off"}`)} />
                  <span aria-hidden="true" className="w-7">{isOn ? "On" : "Off"}</span>
                </label>
                <Button variant="ghost" size="icon-touch" aria-label={`Change ${code}`} onClick={() => setOpen(coupon)}><Pencil /></Button>
              </li>
            );
          })}
        </ul>
      )}
      <CouponWindow key={open === "new" ? "new" : (open?.code ?? "none")} coupon={open} coupons={coupons} busy={busy} onSave={save} onClose={() => setOpen(null)} />
    </Panel>
  );
}

type WindowProps = { coupon: Coupon | "new" | null; coupons: Coupon[]; busy: boolean; onSave: (coupon: Change, done: string) => Promise<boolean>; onClose: () => void };

function CouponWindow({ coupon, coupons, busy, onSave, onClose }: WindowProps) {
  const old = coupon === "new" ? null : coupon;
  const [confirm, question] = useConfirm();
  const [draft, setDraft] = useState({
    code: old?.code ?? "", type: old?.type ?? ("percent" as Coupon["type"]), value: old ? String(old.value) : "",
    minSubtotal: old?.minSubtotal ? String(old.minSubtotal) : "", lastDay: old?.lastDay ?? "",
  });
  const [showErrors, setShowErrors] = useState(false);
  const others = coupons.filter(({ code }) => code !== old?.code);
  const next: Coupon = {
    code: cleanCode(draft.code), type: draft.type, value: draft.value ? Number(draft.value) : NaN,
    minSubtotal: draft.minSubtotal ? Number(draft.minSubtotal) : 0, lastDay: draft.lastDay || null, isOn: old?.isOn ?? true,
  };
  const found = findCouponErrors(next, others.map(({ code }) => code));
  const errors = showErrors ? found : {};
  const isLarge = !found.value && (next.type === "percent" ? next.value > 30 : next.minSubtotal < next.value * 2);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const [firstWrong] = Object.keys(found);
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) return document.getElementById(`coupon-${firstWrong}`)?.focus();
    if (isLarge && !(await confirm({ title: `${couponLabel(next)}?`, text: "That is a large discount. Anyone who has the code can use it.", action: "Yes, save it", keep: "Change it", harmless: true }))) return;
    const isOther = (name: keyof Coupon) => next[name] !== old?.[name];
    // 80 means something else in percent than in rupees, so these two go together.
    const isAmount = (name: string) => (name === "type" || name === "value") && (isOther("type") || isOther("value"));
    const change = Object.fromEntries(Object.entries(next).filter(([name]) => isAmount(name) || isOther(name as keyof Coupon)));
    if (await onSave({ code: old?.code ?? null, change }, `${next.code} is saved`)) onClose();
  };
  const remove = async () => {
    if (!old || !(await confirm({ title: `Delete ${old.code}?`, text: "Nobody can use it any more. Orders that used it stay as they are.", action: "Delete", keep: "Keep it" }))) return;
    if (await onSave({ code: old.code, change: null }, `${old.code} is deleted`)) onClose();
  };

  return (
    <Dialog open={coupon !== null} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      {coupon && (
        <DialogContent className="block max-h-[calc(100dvh-2rem)] overflow-y-auto bg-card p-0 text-base sm:max-w-lg">
          <form noValidate onSubmit={save}>
            <DialogHeader className="border-b border-border px-5 py-4 pr-14"><DialogTitle className="text-2xl text-walnut">{old ? `Change ${old.code}` : "New discount code"}</DialogTitle></DialogHeader>
            <div className="grid gap-x-4 gap-y-5 p-5 sm:grid-cols-2">
              <TextField id="coupon-code" label="Code" error={errors.code} hint="Letters and numbers, short and easy to type" className="sm:col-span-2">
                {(props) => <Input {...props} value={draft.code} maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false} onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })} className={fieldStyle} />}
              </TextField>
              <TextField id="coupon-type" label="Takes off">
                {(props) => <SelectField {...props} title="Takes off" options={[{ value: "percent", label: "Percent" }, { value: "flat", label: "Rupees" }]} value={draft.type} onValueChange={(type) => setDraft({ ...draft, type: type as Coupon["type"] })} />}
              </TextField>
              <TextField id="coupon-value" label={draft.type === "percent" ? "How many percent" : "How many rupees"} error={errors.value}>
                {(props) => <NumberField {...props} value={draft.value} onValueChange={(value) => setDraft({ ...draft, value })} className={fieldStyle} />}
              </TextField>
              <TextField id="coupon-minSubtotal" label="Only from (₹, optional)" error={errors.minSubtotal} hint="What the goods must cost">
                {(props) => <NumberField {...props} value={draft.minSubtotal} onValueChange={(minSubtotal) => setDraft({ ...draft, minSubtotal })} className={fieldStyle} />}
              </TextField>
              <TextField id="coupon-lastDay" label="Last day (optional)" error={errors.lastDay} hint={draft.lastDay ? undefined : "Without a day it has no end"}>
                {(props) => <DateField {...props} title="Last day" value={draft.lastDay} onValueChange={(lastDay) => setDraft({ ...draft, lastDay })} className={fieldStyle} />}
              </TextField>
              {draft.lastDay && <Button type="button" variant="link" size="touch" className="justify-start px-0 sm:col-start-2" onClick={() => setDraft({ ...draft, lastDay: "" })}>No last day</Button>}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-4">
              {old && <Button type="button" variant="link" size="touch" className="mr-auto px-0 text-destructive" disabled={busy} onClick={remove}><Trash2 /> Delete</Button>}
              <Button type="button" variant="quiet" size="touch" className="ml-auto" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="cta" size="touch" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Save</Button>
            </div>
          </form>
        </DialogContent>
      )}
      {question}
    </Dialog>
  );
}
