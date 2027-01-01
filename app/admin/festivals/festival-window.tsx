"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { unprovenWords } from "@/lib/claim-check";
import { festivalsWith, findChangeErrors, nextDates, WORDS_AT_MOST, type Festival, type FestivalChange, type FestivalDates } from "@/lib/festivals";
import { fieldStyle, Hint, TextField } from "../products/form-parts";

type Props = {
  /** With what the owner has changed so far. */
  festival: Festival | null;
  /** As it is in the calendar. */
  original: Festival | undefined;
  isChanged: boolean;
  /** The dates that the owner has set, also when they are over. */
  ownDates: FestivalDates | undefined;
  today: string;
  busy: boolean;
  onSave: (change: FestivalChange | null) => Promise<boolean>;
  onClose: () => void;
};

/** The dates and the words of one banner. */
export function FestivalWindow({ festival, original, isChanged, ownDates, today, busy, onSave, onClose }: Props) {
  const next = festival && nextDates(festival, today);
  const [draft, setDraft] = useState({ from: next?.from ?? "", until: next?.until ?? "", day: next?.day ?? "", strip: festival?.strip ?? "", title: festival?.title ?? "", text: festival?.text ?? "" });
  const [showErrors, setShowErrors] = useState(false);
  const set = (part: Partial<typeof draft>) => setDraft((now) => ({ ...now, ...part }));

  // Without any date the words can still be changed, for a festival that is switched on by hand.
  const dates = draft.from || draft.until || draft.day ? { from: draft.from, until: draft.until, ...(draft.day && { day: draft.day }) } : undefined;
  const words = { strip: draft.strip.trim(), title: draft.title.trim(), text: draft.text.trim() };
  const found = findChangeErrors({ dates, ...words });
  const errors = showErrors ? found : {};
  const unproven = unprovenWords(draft.strip, draft.title, draft.text);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const [firstWrong] = Object.keys(found);
    setShowErrors(Boolean(firstWrong));
    if (firstWrong) return document.getElementById(`festival-${firstWrong}`)?.focus();
    // Only what differs, so that a better text in the calendar still arrives.
    const isSame = (other: FestivalDates | null | undefined) => dates?.from === other?.from && dates?.until === other?.until && dates?.day === other?.day;
    // Own dates stay when nobody touched them. Without them the calendar's dates would count again, and an ended banner come back.
    const newDates = isSame(next) ? ownDates : isSame(original && nextDates(original, today)) ? undefined : dates;
    // The calendar's words as the owner sees them here, with the year in its place.
    const calendar = festivalsWith({ changes: ownDates && festival ? { [festival.id]: { dates: ownDates } } : {} }, today).find(({ id }) => id === festival?.id);
    const change: FestivalChange = {
      ...(newDates && { dates: newDates }),
      ...Object.fromEntries(Object.entries(words).filter(([name, word]) => word !== calendar?.[name as keyof typeof words])),
    };
    if (await onSave(Object.keys(change).length > 0 ? change : null)) onClose();
  };

  return (
    <Dialog open={festival !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      {festival && (
        <DialogContent className="block max-h-[calc(100dvh-2rem)] overflow-y-auto bg-card p-0 text-base sm:max-w-xl">
          <form noValidate onSubmit={save}>
            <DialogHeader className="border-b border-border px-5 py-4 pr-14"><DialogTitle className="text-2xl text-walnut">{festival.name}</DialogTitle></DialogHeader>
            <div className="grid gap-x-4 gap-y-5 p-5 sm:grid-cols-2">
              <TextField id="festival-from" label="First day of the banner" error={errors.from}>
                {(field) => <DateField {...field} title="First day of the banner" min="" value={draft.from} onValueChange={(from) => set({ from })} className={fieldStyle} />}
              </TextField>
              <TextField id="festival-until" label="Last day of the banner" error={errors.until}>
                {(field) => <DateField {...field} title="Last day of the banner" min={draft.from} value={draft.until} onValueChange={(until) => set({ until })} className={fieldStyle} />}
              </TextField>
              <TextField id="festival-day" label="The festival itself (optional)" error={errors.day} hint={draft.day ? undefined : "The page names it until it comes"} className="sm:col-span-2">
                {(field) => <DateField {...field} title="The festival itself" min={draft.from} value={draft.day} onValueChange={(day) => set({ day })} className={fieldStyle} />}
              </TextField>
              {draft.day && <Button type="button" variant="link" size="touch" className="-mt-4 justify-start px-0 sm:col-span-2" onClick={() => set({ day: "" })}>Name no day</Button>}
              <TextField id="festival-strip" label="Line at the top of every page" error={errors.strip} hint={`${draft.strip.length} of ${WORDS_AT_MOST.strip} letters`} className="sm:col-span-2">
                {(field) => <Input {...field} value={draft.strip} onChange={(event) => set({ strip: event.target.value })} className={fieldStyle} />}
              </TextField>
              <TextField id="festival-title" label="Large title on the front page" error={errors.title} hint={`${draft.title.length} of ${WORDS_AT_MOST.title} letters`} className="sm:col-span-2">
                {(field) => <Input {...field} value={draft.title} onChange={(event) => set({ title: event.target.value })} className={fieldStyle} />}
              </TextField>
              <TextField id="festival-text" label="Text below it" error={errors.text} hint={`${draft.text.length} of ${WORDS_AT_MOST.text} letters`} className="sm:col-span-2">
                {(field) => <Textarea {...field} rows={3} value={draft.text} onChange={(event) => set({ text: event.target.value })} className="min-h-24 rounded-lg border-walnut/30 bg-card px-3.5 py-3 text-base text-walnut md:text-base" />}
              </TextField>
              {unproven.length > 0 && <div className="sm:col-span-2"><Hint>Take these words out, unless you have a paper that shows it: <strong className="font-semibold">{unproven.join(", ")}</strong>.</Hint></div>}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-4">
              {isChanged && <Button type="button" variant="link" size="touch" className="mr-auto px-0" disabled={busy} onClick={async () => { if (await onSave(null)) onClose(); }}>Back to the original</Button>}
              <Button type="button" variant="quiet" size="touch" className="ml-auto" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="cta" size="touch" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Save</Button>
            </div>
          </form>
        </DialogContent>
      )}
    </Dialog>
  );
}
