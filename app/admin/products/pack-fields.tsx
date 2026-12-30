"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { Switch } from "@/components/ui/switch";
import { percentOff, pricePer100g, rupees } from "@/lib/format";
import { openDoubt } from "@/lib/price-check";
import { cn } from "@/lib/utils";
import { fieldStyle, Hint, TextField } from "./form-parts";
import { emptyPack, inNumbers, type PackDraft } from "./product";

const UNITS = ["g", "kg", "ml"].map((unit) => ({ value: unit, label: unit }));

/** All pack sizes of a product. Each can have its own price and be sold out by itself. */
export function PackFields({ name, packs, errors, isMeant, onMeant, onChange }: {
  name: string; packs: PackDraft[]; errors: Record<string, string>;
  /** The owner has said that this price is right although it looks unusual. */
  isMeant: (pack: PackDraft) => boolean; onMeant: (pack: PackDraft) => void; onChange: (packs: PackDraft[]) => void;
}) {
  const set = (key: string, part: Partial<PackDraft>) => onChange(packs.map((pack) => (pack.key === key ? { ...pack, ...part } : pack)));
  const numbers = packs.map(inNumbers);
  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {packs.map((pack, index) => {
          const { key, weight, weightUnit, price, before, inStock } = pack;
          const doubt = weight && price ? openDoubt(name, numbers[index], numbers, (each) => isMeant(packs[numbers.indexOf(each)])) : null;
          const per100 = weight && price ? pricePer100g(numbers[index]) : null;
          const off = percentOff({ price: Number(price), compareAtPrice: Number(before) });
          return (
            <li key={key} className="space-y-3 rounded-xl border border-border p-4">
              <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-[1.2fr_1fr_1fr]">
                <TextField id={`weight-${key}`} label="Size" error={errors[`weight-${key}`]} className="col-span-2 sm:col-span-1">
                  {(field) => (
                    <div className="flex gap-2">
                      <NumberField {...field} value={weight} onValueChange={(text) => set(key, { weight: text })} className={cn(fieldStyle, "flex-1")} />
                      <div className="w-20 shrink-0"><SelectField aria-label="Unit" title="Unit" options={UNITS} value={weightUnit} onValueChange={(unit) => set(key, { weightUnit: unit })} /></div>
                    </div>
                  )}
                </TextField>
                <TextField id={`price-${key}`} label="Price (₹)" error={errors[`price-${key}`]} hint={per100 !== null && `${rupees(per100)} per 100 g`}>
                  {(field) => <NumberField {...field} value={price} onValueChange={(text) => set(key, { price: text })} className={fieldStyle} />}
                </TextField>
                <TextField id={`before-${key}`} label="Price before (₹)" error={errors[`before-${key}`]} hint={off > 0 ? `Shown as ${off}% off` : "Empty if there is none"}>
                  {(field) => <NumberField {...field} value={before} onValueChange={(text) => set(key, { before: text })} className={fieldStyle} />}
                </TextField>
              </div>
              {doubt && (
                <Hint>
                  <strong className="font-semibold">Is this price right?</strong> {doubt.text}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {doubt.suggestion && <Button type="button" variant="quiet" size="touch" onClick={() => set(key, { price: String(doubt.suggestion) })}>Use {rupees(doubt.suggestion)}</Button>}
                    <Button type="button" variant="quiet" size="touch" onClick={() => onMeant(pack)}>Yes, {rupees(Number(price))} is right</Button>
                  </div>
                </Hint>
              )}
              <div className="flex items-center justify-between gap-3">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 pl-1 text-base text-walnut"><Switch checked={inStock} onCheckedChange={(on) => set(key, { inStock: on })} /> {inStock ? "In stock" : "Sold out"}</label>
                {packs.length > 1 && <Button type="button" variant="link" size="touch" className="px-0 text-destructive" onClick={() => onChange(packs.filter((each) => each !== pack))}><Trash2 /> Remove<span className="sr-only"> the pack of {weight} {weightUnit}</span></Button>}
              </div>
            </li>
          );
        })}
      </ul>
      <Button type="button" variant="quiet" size="touch" onClick={() => onChange([...packs, emptyPack()])}><Plus /> Add a pack size</Button>
      {packs.some(({ before }) => before) && <p className="text-sm text-muted-foreground">“Price before” is crossed out in the shop. Write only a price that you really asked before.</p>}
    </div>
  );
}
