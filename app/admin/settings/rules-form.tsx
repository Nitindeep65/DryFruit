"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { Switch } from "@/components/ui/switch";
import { rupees } from "@/lib/format";
import { deliveryTexts, findRuleErrors, isAlwaysFree, phoneNumber, type ShopRules } from "@/lib/shop-rules";
import { askAdmin } from "../admin-fetch";
import { send } from "../orders/use-orders";
import { Panel } from "../parts";
import { fieldStyle, TextField } from "../products/form-parts";

const AMOUNTS = ["deliveryFee", "freeDeliveryFrom", "daysFrom", "daysUntil", "codFee", "giftWrapFee"] as const;
type Amount = (typeof AMOUNTS)[number];
/** As typed. An empty field is not zero. */
type Draft = Record<Amount | "email" | "phone" | "whatsapp", string> & { cashOnDelivery: boolean };

const draftOf = (rules: ShopRules): Draft => ({
  ...(Object.fromEntries(AMOUNTS.map((name) => [name, String(rules[name])])) as Record<Amount, string>),
  cashOnDelivery: rules.cashOnDelivery, email: rules.email, phone: rules.phone ?? "", whatsapp: rules.whatsapp ?? "",
});

const numberOf = (text: string) => (text.trim() ? Number(text) : NaN);
// What is no phone number stays as it was typed, so that the check can say so.
const phoneOf = (text: string) => (text.trim() ? (phoneNumber(text) ?? text) : null);
const rulesOf = (draft: Draft): ShopRules => ({
  ...(Object.fromEntries(AMOUNTS.map((name) => [name, numberOf(draft[name])])) as Record<Amount, number>),
  // Without cash its field is hidden, so an empty one must not stop the owner.
  ...(!draft.cashOnDelivery && Number.isNaN(numberOf(draft.codFee)) && { codFee: 0 }),
  cashOnDelivery: draft.cashOnDelivery, email: draft.email.trim(), phone: phoneOf(draft.phone), whatsapp: phoneOf(draft.whatsapp),
});

/** Fees, delivery and contact, with the words that shoppers will read. */
export function RulesForm({ saved, onSaved }: { saved: ShopRules; onSaved: (rules: ShopRules) => void }) {
  const router = useRouter();
  /** Only what was typed here. The rest follows what is saved, also when another device changes it. */
  const [typed, setTyped] = useState<Partial<Draft>>({});
  const draft = { ...draftOf(saved), ...typed };
  const set = (part: Partial<Draft>) => setTyped((now) => ({ ...now, ...part }));
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const rules = rulesOf(draft);
  const found = findRuleErrors(rules);
  const errors = showErrors ? found : {};
  const changed = Object.fromEntries(Object.entries(rules).filter(([name, value]) => !Object.is(value, saved[name as keyof ShopRules])));
  const isChanged = Object.keys(changed).length > 0;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const [firstWrong] = Object.keys(found);
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) return document.getElementById(`rule-${firstWrong}`)?.focus();
    setBusy(true);
    try {
      const answer = await askAdmin<{ rules: ShopRules }>("/api/admin/settings", send("PUT", { rules: changed }));
      onSaved(answer.rules);
      setTyped({});
      router.refresh(); // the parcel slip prints the email
      toast.success("Saved. The shop uses it now.");
    } catch (error) {
      toast.error((error as Error).message);
    }
    setBusy(false);
  };

  const field = (name: Exclude<keyof Draft, "cashOnDelivery">, label: string, more: { hint?: string; className?: string; type?: string } = {}) => (
    <TextField id={`rule-${name}`} label={label} error={errors[name]} hint={more.hint} className={more.className}>
      {(props) =>
        (AMOUNTS as readonly string[]).includes(name)
          ? <NumberField {...props} value={draft[name]} onValueChange={(text) => set({ [name]: text })} className={fieldStyle} />
          : <Input {...props} type={more.type} autoComplete="off" value={draft[name]} onChange={(event) => set({ [name]: event.target.value })} className={fieldStyle} />}
    </TextField>
  );

  return (
    <form noValidate onSubmit={save} className="space-y-5">
      <Panel title="Delivery and fees" text="In whole rupees. 0 means free.">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {field("deliveryFee", "Delivery (₹)")}
          {field("freeDeliveryFrom", "Free delivery from (₹)", { hint: "0: every order is delivered free" })}
          {field("daysFrom", "Arrives after (days)", { hint: "Business days, at the earliest" })}
          {field("daysUntil", "At the latest (days)")}
        </div>
        <div className="mt-5 grid items-start gap-x-4 gap-y-5 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p id="rule-cash" className="mb-1.5 text-base font-medium text-walnut">Cash on delivery</p>
            <label className="flex h-12 w-fit cursor-pointer items-center gap-3 pl-1 text-base text-walnut">
              <Switch aria-labelledby="rule-cash" checked={draft.cashOnDelivery} onCheckedChange={(cashOnDelivery) => set({ cashOnDelivery })} /> {draft.cashOnDelivery ? "Yes, we take cash" : "No, only online"}
            </label>
          </div>
          {draft.cashOnDelivery && field("codFee", "Extra for cash (₹)")}
          {field("giftWrapFee", "Gift wrap (₹)")}
        </div>
      </Panel>

      <Panel title="How shoppers reach you" text="An empty phone or WhatsApp number is not shown in the shop.">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          {field("email", "Email", { type: "email", className: "sm:col-span-2 lg:col-span-1" })}
          {field("phone", "Phone (optional)", { type: "tel" })}
          {field("whatsapp", "WhatsApp (optional)", { type: "tel" })}
        </div>
      </Panel>

      <Panel>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-walnut">Shoppers read</p>
            <p aria-live="polite" className="mt-1 text-base leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              {Object.keys(found).length > 0 ? "Something above is not right yet. Press Save to see it." : wordsOf(rules)}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {isChanged && <Button type="button" variant="quiet" size="xl" disabled={busy} onClick={() => { setTyped({}); setShowErrors(false); }}>Undo</Button>}
            <Button type="submit" variant="cta" size="xl" disabled={busy || !isChanged}>{busy && <Loader2 className="animate-spin" />}{isChanged || busy ? "Save" : "All saved"}</Button>
          </div>
        </div>
      </Panel>
    </form>
  );
}

function wordsOf(rules: ShopRules) {
  const { cost, time, cod } = deliveryTexts(rules);
  const wrap = rules.giftWrapFee ? `Gift wrap for ${rupees(rules.giftWrapFee)}` : "Gift wrap for free";
  return `${cost}. Arrives in ${time}. ${cod ? `${cod}. ` : "No cash on delivery. "}${wrap}. A pack for ${rupees(200)} costs ${rupees(200 + (isAlwaysFree(rules) || rules.freeDeliveryFrom <= 200 ? 0 : rules.deliveryFee))} with delivery.`;
}
