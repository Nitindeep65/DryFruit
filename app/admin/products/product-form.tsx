"use client";

import { useState } from "react";
import { ExternalLink, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { unprovenWords } from "@/lib/claim-check";
import { packSize, rupees } from "@/lib/format";
import { openDoubt } from "@/lib/price-check";
import type { DBProduct } from "@/lib/product-conversion";
import { slugOf } from "@/lib/slug";
import { askAdmin } from "../admin-fetch";
import { send } from "../orders/use-orders";
import { CHECKED_TEXTS } from "./checked-texts";
import { Hint, Part, TextField, fieldStyle } from "./form-parts";
import { PackFields } from "./pack-fields";
import { PictureFields } from "./picture-fields";
import { CATEGORIES, draftOf, emptyPack, findErrors, inNumbers, newSku, packsToSave, type Draft, type PackDraft } from "./product";
import { READY_TEXTS } from "./ready-texts";

/** `meant` has the unusual prices that the owner has confirmed, by stock code. */
type Props = { product: DBProduct | "new" | null; meant: Record<string, number>; onClose: () => void; onSaved: () => Promise<void> };

/** Everything about one product, in a window over the list. */
export function ProductForm({ product, meant, onClose, onSaved }: Props) {
  const [confirm, question] = useConfirm();
  const [changed, setChanged] = useState(false);

  const close = async () => {
    if (changed && !(await confirm({ title: "Leave without saving?", text: "What you changed here is lost.", action: "Leave", keep: "Go on editing" }))) return;
    setChanged(false);
    onClose();
  };
  return (
    <Dialog open={product !== null} onOpenChange={(open) => { if (!open) close(); }}>
      {product && (
        <DialogContent className="block max-h-[calc(100dvh-2rem)] overflow-y-auto bg-card p-0 text-base sm:max-w-3xl">
          <Form
            key={product === "new" ? "new" : product.id}
            product={product === "new" ? null : product}
            meant={meant}
            confirm={confirm}
            onChange={() => setChanged(true)}
            onCancel={close}
            // The list first: a product that is opened again at once must not show, and later save, its old packs.
            onDone={async () => { await onSaved(); setChanged(false); onClose(); }}
            onStale={onSaved}
          />
        </DialogContent>
      )}
      {/* Inside the window it belongs to. Beside it, Escape would reach both. */}
      {question}
    </Dialog>
  );
}

type FormProps = {
  product: DBProduct | null;
  meant: Record<string, number>;
  confirm: ReturnType<typeof useConfirm>[0];
  onChange: () => void;
  onCancel: () => void;
  onDone: () => Promise<void>;
  /** Another device has changed this product: the list has to be read again before it is opened again. */
  onStale: () => Promise<void>;
};

/** A form that stayed open for long would put old prices back. */
async function isUnchanged(product: DBProduct) {
  const { product: now } = await askAdmin<{ product: DBProduct }>(`/api/products/${product.slug}`, { cache: "no-store" });
  const text = (each: DBProduct) => JSON.stringify(draftOf(each), (name, value) => (name === "key" ? undefined : value));
  return text(now) === text(product);
}

function Form({ product, meant, confirm, onChange, onCancel, onDone, onStale }: FormProps) {
  const [draft, setDraft] = useState(() => draftOf(product));
  /** Prices confirmed in this form, by the key of the pack. */
  const [confirmed, setConfirmed] = useState<Record<string, number>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (part: Partial<Draft>) => { setDraft((now) => ({ ...now, ...part })); onChange(); };

  /** Which ready text a new product began with. */
  const [ready, setReady] = useState("");
  const begin = (chosen: string) => {
    const { sizes, ...texts } = READY_TEXTS.find(({ name }) => name === chosen)!;
    setReady(chosen);
    const pricesWritten = draft.packs.some(({ price, before }) => price || before);
    set({ ...texts, packs: pricesWritten ? draft.packs : sizes.map(emptyPack) });
  };

  /** After the first try to save, an error stays until its field is right. */
  const errors = showErrors ? findErrors(draft) : {};
  const words = unprovenWords(draft.shortDescription, draft.description);
  const checkedText = CHECKED_TEXTS[product?.slug ?? ""];

  const isMeant = ({ key, sku, price }: PackDraft) => meant[sku] === Number(price) || confirmed[key] === Number(price);

  /** Asks about prices that look wrong, but only about those that were changed here. Null: the owner wants to change them. */
  const askAboutPrices = async (): Promise<Record<string, number> | null> => {
    const packs = draft.packs.map((pack) => ({ ...inNumbers(pack), draft: pack }));
    const before = new Map(product?.variants.map((pack) => [pack.sku, pack.price / 100]));
    const doubt = (pack: (typeof packs)[number]) => openDoubt(draft.name, pack, packs, (each) => isMeant(each.draft));
    const odd = packs.filter((pack) => before.get(pack.draft.sku) !== pack.price && doubt(pack));
    if (odd.length === 0) return confirmed;
    const sure = await confirm({
      title: `${odd.map((pack) => `${rupees(pack.price)} for ${packSize(pack)}`).join(", ")}?`,
      text: `${odd.map((pack) => doubt(pack)!.text).join(" ")} Shoppers can buy at this price at once.`,
      action: "Yes, use this price",
      keep: "Change it",
    });
    return sure ? { ...confirmed, ...Object.fromEntries(odd.map((pack) => [pack.draft.key, pack.price])) } : null;
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const [firstWrong] = Object.keys(findErrors(draft));
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) return document.getElementById(firstWrong)?.focus();
    const prices = await askAboutPrices();
    if (!prices) return;

    setBusy(true);
    const slug = product?.slug ?? slugOf(draft.name);
    const { packs: drafts, pictures, labels, ...texts } = draft;
    const packs = drafts.map((pack) => ({ ...pack, sku: pack.sku || newSku(pack, slug) }));
    try {
      if (product && !(await isUnchanged(product))) {
        await onStale();
        throw new Error("This product was changed on another device meanwhile. Close this window, open the product again and repeat your change.");
      }
      await askAdmin(product ? `/api/products/${product.slug}` : "/api/products", {
        method: product ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...texts,
          name: draft.name.trim(),
          origin: draft.origin.trim(),
          certifications: labels,
          images: pictures,
          inStock: packs.some((pack) => pack.inStock),
          variants: packsToSave(packs),
          ...(!product && { slug }),
        }),
      });
      const kept = packs.filter(({ key, price }) => prices[key] === Number(price)).map(({ sku, price }) => [sku, Number(price)]);
      // The product is saved already. Without this the admin area only asks about the price once more.
      if (kept.length > 0) await askAdmin("/api/admin/settings", send("PUT", { meantPrices: Object.fromEntries(kept) })).catch(() => {});
      toast.success(product ? "Saved. The shop shows it now." : `${draft.name.trim()} is in the shop now.`);
      await onDone();
    } catch (error) {
      const { message } = error as Error;
      toast.error(message.includes("already exists") ? "There is already a product with this name." : message);
      setBusy(false);
    }
  };

  const remove = async () => {
    const sure = await confirm({ title: "Delete this product?", text: `${product!.name} leaves the shop at once, with all its pack sizes. This cannot be undone. If it only ran out, switch it to “Sold out” instead.`, action: "Delete the product" });
    if (!sure) return;
    setBusy(true);
    try {
      await askAdmin(`/api/products/${product!.slug}`, { method: "DELETE" });
      toast.success(`${product!.name} is deleted.`);
      await onDone();
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={save}>
      <div className="space-y-7 p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="pr-8 font-heading text-2xl font-normal text-walnut">{product ? product.name : "Add a product"}</DialogTitle>
          {product && <a href={`/product/${product.slug}`} target="_blank" className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-terracotta underline-offset-4 hover:underline">See it in the shop <ExternalLink className="size-4" /></a>}
        </DialogHeader>

        {!product && (
          <Part title="Begin with a ready text" text="Fills in the name, the group, the texts and two pack sizes. You add the prices, the place where it grows and a photo.">
            <SelectField
              id="product-ready" title="Ready texts" aria-label="Begin with a ready text" placeholder="Choose a food" options={READY_TEXTS.map(({ name }) => ({ value: name, label: name }))}
              value={ready} onValueChange={begin}
            />
          </Part>
        )}

        <Part title="Packs and prices" text="Prices include all taxes.">
          <PackFields name={draft.name} packs={draft.packs} errors={errors} isMeant={isMeant} onMeant={({ key, price }) => { setConfirmed((now) => ({ ...now, [key]: Number(price) })); onChange(); }} onChange={(packs) => set({ packs })} />
        </Part>

        <Part title="Name and place">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="product-name" label="Name" error={errors["product-name"]} className="sm:col-span-2">
              {(field) => <Input {...field} value={draft.name} onChange={(event) => set({ name: event.target.value })} maxLength={255} placeholder="For example Kashmiri Mamra Almonds" className={fieldStyle} />}
            </TextField>
            <TextField id="product-group" label="Group">
              {(field) => <SelectField {...field} title="Group" options={CATEGORIES} value={draft.category} onValueChange={(category) => set({ category: category as Draft["category"] })} />}
            </TextField>
            <TextField id="product-origin" label="Where it grows" hint={!draft.origin.trim() && "Shoppers see “Ask us” until you write the place."}>
              {(field) => <Input {...field} value={draft.origin} onChange={(event) => set({ origin: event.target.value })} maxLength={100} placeholder="For example Budgam, Kashmir" className={fieldStyle} />}
            </TextField>
          </div>
        </Part>

        <Part title="Texts" text="What it is, how it tastes and how to use it.">
          <div className="space-y-4">
            <TextField id="product-short" label="In one line" hint="Also shown by Google under the name.">
              {(field) => <Input {...field} value={draft.shortDescription} onChange={(event) => set({ shortDescription: event.target.value })} maxLength={200} className={fieldStyle} />}
            </TextField>
            <TextField id="product-text" label="On the product's page">
              {(field) => <Textarea {...field} value={draft.description} onChange={(event) => set({ description: event.target.value })} rows={5} className="min-h-32 rounded-lg border-walnut/30 bg-card px-3.5 py-3 text-base text-walnut md:text-base" />}
            </TextField>
            {words.length > 0 && (
              <Hint>
                Take these words out, unless you have a paper that shows it: <strong className="font-semibold">{words.join(", ")}</strong>.
                {checkedText && <Button type="button" variant="quiet" size="touch" className="mt-3 flex" onClick={() => set(checkedText)}>Use a text without them</Button>}
              </Hint>
            )}
            {draft.labels.length > 0 && (
              <div>
                <p className="text-base font-medium text-walnut">Labels saved with this product</p>
                <p className="text-sm text-muted-foreground">Take out what you have no certificate for.</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {draft.labels.map((label) => (
                    <li key={label} className="inline-flex items-center rounded-lg border border-border pl-3.5 text-base text-walnut">
                      {label}
                      <Button type="button" variant="ghost" size="icon-touch" aria-label={`Take out ${label}`} onClick={() => set({ labels: draft.labels.filter((each) => each !== label) })}><X /></Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Part>

        <Part title="Pictures" text="The first one is on the card in the shop.">
          <PictureFields slug={product?.slug ?? slugOf(draft.name)} pictures={draft.pictures} onChange={(pictures) => set({ pictures })} onBusy={setUploading} />
        </Part>

        <Part title="Where it stands">
          <div className="flex flex-col gap-1 text-base text-walnut">
            <label className="flex min-h-11 cursor-pointer items-center gap-3"><Checkbox checked={draft.isBestseller} onChange={(event) => set({ isBestseller: event.target.checked })} /> Show it among the first on the front page</label>
            <label className="flex min-h-11 cursor-pointer items-center gap-3"><Checkbox checked={draft.isNew} onChange={(event) => set({ isNew: event.target.checked })} /> Newly added, first under “Newest”</label>
          </div>
        </Part>

        {product && <Button type="button" variant="link" size="touch" className="px-0 text-destructive" disabled={busy} onClick={remove}><Trash2 /> Delete this product</Button>}
      </div>

      <div className="sticky bottom-0 z-20 grid grid-cols-2 gap-3 border-t border-border bg-card p-4 sm:flex sm:justify-end sm:px-6">
        <button type="button" onClick={onCancel} className={buttonVariants({ variant: "quiet", size: "xl" })}>Cancel</button>
        <Button type="submit" variant="cta" size="xl" disabled={busy || uploading}>{busy ? "Saving…" : uploading ? "Picture is loading…" : product ? "Save" : "Add to the shop"}</Button>
      </div>
    </form>
  );
}
