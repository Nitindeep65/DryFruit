"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { unprovenWords } from "@/lib/claim-check";
import { DEFAULT_FRONT, findFrontErrors, FRONT_AT_MOST, FRONT_LINKS, type FrontWords } from "@/lib/front-words";
import { SCENES } from "@/lib/scenes";
import { askAdmin } from "../admin-fetch";
import { send } from "../orders/use-orders";
import { Panel } from "../parts";
import { fieldStyle, Hint, TextField } from "../products/form-parts";

const isSame = (a: FrontWords, b: FrontWords) => Object.entries(a).every(([name, value]) => value === b[name as keyof FrontWords]);

export function FrontForm({ saved, festivalNow, onSaved }: { saved: FrontWords; festivalNow: string | null; onSaved: (front: FrontWords) => void }) {
  /** Only what was typed here. The rest follows what is saved, also when another device changes it. */
  const [typed, setTyped] = useState<Partial<FrontWords>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const front = { ...saved, ...typed };
  const found = findFrontErrors(front);
  const errors = showErrors ? found : {};
  const changed = Object.fromEntries(Object.entries(front).filter(([name, value]) => value.trim() !== saved[name as keyof FrontWords]));
  const isChanged = Object.keys(changed).length > 0;
  const unproven = unprovenWords(front.strip, front.title, front.text, front.button, front.second);

  const put = async (what: Partial<FrontWords> | null, done: string) => {
    setBusy(true);
    try {
      onSaved((await askAdmin<{ front: FrontWords }>("/api/admin/settings", send("PUT", { front: what }))).front);
      setTyped({});
      toast.success(done);
    } catch (error) {
      toast.error((error as Error).message);
    }
    setBusy(false);
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const [firstWrong] = Object.keys(found);
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) return document.getElementById(`front-${firstWrong}`)?.focus();
    put(changed, festivalNow ? `Saved. It shows when ${festivalNow} is over.` : "Saved. The shop shows it now.");
  };

  const field = (name: keyof typeof FRONT_AT_MOST, label: string, hint?: string) => (
    <TextField id={`front-${name}`} label={label} error={errors[name]} hint={`${front[name].length} of ${FRONT_AT_MOST[name]} letters${hint ? `. ${hint}` : ""}`}>
      {(props) =>
        name === "text"
          ? <Textarea {...props} rows={3} value={front.text} onChange={(event) => setTyped((now) => ({ ...now, text: event.target.value.replace(/\n/g, " ") }))} className="min-h-24 rounded-lg border-walnut/30 bg-card px-3.5 py-3 text-base text-walnut md:text-base" />
          : <Input {...props} autoComplete="off" value={front[name]} onChange={(event) => setTyped((now) => ({ ...now, [name]: event.target.value }))} className={fieldStyle} />}
    </TextField>
  );
  const page = (name: "buttonTo" | "secondTo", label: string) => (
    <TextField id={`front-${name}`} label={label} error={errors[name]}>
      {(props) => <SelectField {...props} title={label} options={FRONT_LINKS} value={front[name]} onValueChange={(to) => setTyped((now) => ({ ...now, [name]: to }))} />}
    </TextField>
  );

  return (
    <form noValidate onSubmit={save} className="grid items-start gap-4 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-4">
        {festivalNow && (
          <Panel>
            <p className="text-base text-walnut">The banner for <strong className="font-semibold">{festivalNow}</strong> is at the top now. Your words come back when it is over. Its own words are under <Link href="/admin/festivals" className="font-semibold text-terracotta underline underline-offset-4">Festivals</Link>.</p>
          </Panel>
        )}
        <Panel title="At the top of the front page">
          <div className="space-y-5">
            {field("title", "Large title")}
            {field("text", "Text below it")}
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              {field("button", "First button")}
              {page("buttonTo", "It opens")}
              {field("second", "Second button (optional)", "Empty: only one button")}
              {front.second.trim() && page("secondTo", "It opens")}
            </div>
          </div>
        </Panel>
        <Panel title="Above the menu" text="One line on every page, for news such as a holiday or a late courier.">
          {field("strip", "Your line (optional)", "Empty: it names the delivery")}
        </Panel>
        <Panel title="Which products come first">
          <p className="text-base leading-relaxed text-walnut">Open a product and tick “Show it among the first on the front page”.</p>
          <Link href="/admin/products" className={`${buttonVariants({ variant: "quiet", size: "touch" })} mt-3`}>Open the products</Link>
        </Panel>
      </div>

      <div className="space-y-4 lg:sticky lg:top-20">
        <Panel title="So it looks">
          <Preview front={front} />
        </Panel>
        {unproven.length > 0 && <Hint>Take these words out, unless you have a paper that shows it: <strong className="font-semibold">{unproven.join(", ")}</strong>.</Hint>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="cta" size="xl" disabled={busy || !isChanged}>{busy && <Loader2 className="animate-spin" />}{isChanged || busy ? "Save" : "All saved"}</Button>
          {isChanged && <Button type="button" variant="quiet" size="xl" disabled={busy} onClick={() => { setTyped({}); setShowErrors(false); }}>Undo</Button>}
          <a href="/" target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "quiet", size: "xl" })}>See it <ExternalLink /></a>
        </div>
        {!isSame(saved, DEFAULT_FRONT) && !isChanged && <Button type="button" variant="link" size="touch" className="px-0" disabled={busy} onClick={() => put(null, "The first words are back")}>Back to the first words</Button>}
      </div>
    </form>
  );
}

/** The top of the front page on a phone, small. */
function Preview({ front }: { front: FrontWords }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-[#E5D7C3]" aria-hidden="true">
      <p className="min-h-7 bg-deodar px-3 py-1.5 text-center text-xs text-cream [overflow-wrap:anywhere]">{front.strip || "Free delivery and cash on delivery, as in your settings"}</p>
      <div className="px-4 pt-5 [overflow-wrap:anywhere]">
        <p className="font-heading text-3xl leading-[1.08] text-walnut">{front.title}</p>
        <p className="mt-3 text-sm leading-relaxed text-earth-dark">{front.text}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
          <span className="rounded-lg bg-terracotta px-3.5 py-2.5 text-white">{front.button || "…"}</span>
          {front.second.trim() && <span className="rounded-lg border border-walnut/30 bg-card px-3.5 py-2.5 text-walnut">{front.second}</span>}
        </div>
      </div>
      {/* The same small file as on a phone. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${SCENES.table.files}-phone-800.webp`} alt="" className="-mt-4 aspect-[4/3] w-full object-cover [mask-image:linear-gradient(to_bottom,transparent,black_18%)]" />
    </div>
  );
}
