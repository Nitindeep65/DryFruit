"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { ExternalLink, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { dressingOf, festivals, festivalsWith, nextDates, pickFestival, todayInIndia, type Festival, type FestivalChange, type FestivalSwitches } from "@/lib/festivals";
import { cn } from "@/lib/utils";
import { askAdmin } from "../admin-fetch";
import { send } from "../orders/use-orders";
import { Loading, PageTitle, Problem } from "../parts";
import { useFresh } from "../use-fresh";
import { useKept } from "../use-kept";
import { FestivalWindow } from "./festival-window";

type Choice = "date" | "on" | "off";
const CHOICES: { value: Choice; label: string }[] = [
  { value: "date", label: "By date" },
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];

const shortDate = (day: string) =>
  new Date(`${day}T00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Turns festivals on and off, and changes their dates and words. The pictures are in public/festivals. */
export default function FestivalsPage() {
  const [switches, setSwitches] = useKept<FestivalSwitches>("festivals");
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const today = todayInIndia();

  const [open, setOpen] = useState<string | null>(null);

  /** Goes up with each save, so that an answer from before it is not shown as the newest. */
  const saves = useRef(0);
  const load = useCallback((quiet = false) => {
    const before = saves.current;
    if (!quiet) setProblem(null);
    askAdmin<{ switches: FestivalSwitches }>("/api/admin/festivals").then(
      ({ switches }) => { if (before === saves.current) setSwitches(switches); },
      (error: Error) => { if (!quiet) setProblem(error.message); }
    );
  }, [setSwitches]);
  // Another device may have changed something.
  useFresh(useCallback(() => load(true), [load]));
  useEffect(() => {
    const timer = setTimeout(() => load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  const save = async (change: { allOff: boolean } | { id: string; choice: Choice } | { id: string; change: FestivalChange | null }, done: string) => {
    setSaving(true);
    saves.current += 1;
    try {
      setSwitches((await askAdmin<{ switches: FestivalSwitches }>("/api/admin/festivals", send("PUT", change))).switches);
      toast.success(done);
      return true;
    } catch (error) {
      toast.error((error as Error).message);
      return false;
    } finally {
      saves.current += 1; // a look that began while this was saved is old too
      setSaving(false);
    }
  };

  if (!switches) {
    return problem ? <Problem text={problem} onRetry={() => load()} /> : <Loading what="the festivals" />;
  }

  const showing = pickFestival(today, switches);
  // Running first, then by date. Those without new dates come last.
  const all = festivalsWith(switches);
  const sorted = [...all].sort((a, b) => (nextDates(a, today)?.from ?? "9").localeCompare(nextDates(b, today)?.from ?? "9"));

  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle title="Festivals" text="A festival dresses the whole shop from its first day to its last. “On” shows it now, and “Off” hides it. You can change the dates and the words. A new picture needs a developer." />

      <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
        <div>
          <p id="all-festivals" className="text-lg font-semibold text-walnut">Festival banners</p>
          <p className="text-sm text-muted-foreground">
            {switches.allOff ? "All off. The shop shows its usual page." : showing ? <>On the shop now: <strong className="text-walnut">{showing.name}</strong></> : "On. No festival is running today."}
          </p>
        </div>
        <Switch
          aria-labelledby="all-festivals"
          checked={!switches.allOff}
          disabled={saving}
          onCheckedChange={(on) => save({ allOff: !on }, on ? "Festival banners are on" : "All festival banners are off")}
        />
      </div>

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {sorted.map((festival) => (
          <FestivalCard
            key={festival.id}
            festival={festival}
            today={today}
            showing={festival.id === showing?.id}
            choice={switches.choices[festival.id] ?? "date"}
            disabled={saving || switches.allOff}
            onOpen={() => setOpen(festival.id)}
            onChoice={(choice) => save({ id: festival.id, choice }, `${festival.name}: ${CHOICES.find(({ value }) => value === choice)?.label.toLowerCase()}`)}
          />
        ))}
      </ul>
      <FestivalWindow
        key={open ?? "none"}
        festival={all.find(({ id }) => id === open) ?? null}
        original={festivals.find(({ id }) => id === open)}
        isChanged={open !== null && open in switches.changes}
        ownDates={open ? switches.changes[open]?.dates : undefined}
        today={today}
        busy={saving}
        onSave={(change) => save({ id: open!, change }, change ? "Saved. The shop uses it now." : "The original is back")}
        onClose={() => setOpen(null)}
      />
    </div>
  );
}

function FestivalCard({ festival, today, showing, choice, disabled, onOpen, onChoice }: {
  festival: Festival; today: string; showing: boolean; choice: Choice; disabled: boolean; onOpen: () => void; onChoice: (choice: Choice) => void;
}) {
  const { colours, id, name, title } = festival;
  const { picture, style } = dressingOf(festival);
  const next = nextDates(festival, today);
  return (
    <li className={cn("overflow-hidden rounded-xl border bg-card", showing ? "border-sage ring-1 ring-sage" : "border-border")}>
      <div data-festival={id} className={cn("relative isolate flex h-44 items-end overflow-hidden p-4", colours.words === "light" ? "text-cream" : "text-walnut")} style={{ ...style, background: colours.ground } as React.CSSProperties}>
        {picture && (
          <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-[76%] [mask-image:linear-gradient(to_right,transparent,black_45%)]">
            <Image src={`${picture}-1600.webp`} alt="" fill sizes="(min-width: 48rem) 20rem, 76vw" className="object-cover object-[60%_60%]" />
          </div>
        )}
        <div aria-hidden="true" className="garland absolute inset-x-0 top-0" />
        <p className="max-w-[46%] font-heading text-2xl leading-tight">{title}</p>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-semibold text-walnut">{name}</h2>
          {showing && <span className="shrink-0 rounded-full bg-sage px-2.5 py-0.5 text-xs font-semibold text-white">On the shop</span>}
        </div>
        <p className="mt-1 text-sm tabular-nums text-muted-foreground">
          {next ? `${shortDate(next.from)} to ${shortDate(next.until)}` : "Has no dates to come. Press “Change” to set them."}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <RadioGroup aria-label={name} value={choice} disabled={disabled} onValueChange={(value) => onChoice(value as Choice)} className="flex rounded-lg border border-walnut/25 p-0.5">
            {CHOICES.map(({ value, label }) => (
              <Radio.Root
                key={value}
                value={value}
                aria-label={label}
                className="grid h-10 cursor-pointer place-items-center rounded-md px-3.5 text-sm font-semibold text-walnut outline-none focus-visible:outline-2 data-checked:bg-walnut data-checked:text-white data-disabled:cursor-not-allowed data-disabled:opacity-50"
              >
                {label}
              </Radio.Root>
            ))}
          </RadioGroup>
          <div className="flex items-center gap-1">
            <Button variant="link" size="touch" className="px-2" onClick={onOpen}><Pencil /> Change<span className="sr-only"> {name}</span></Button>
            <a href={`/festival-preview/${id}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
              See it <ExternalLink className="size-4" /><span className="sr-only"> {name}</span>
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}
