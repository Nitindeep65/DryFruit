"use client";

import { useEffect, useState } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { LOOKS } from "@/components/festival/looks";
import css from "@/components/festival/festival.module.css";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { festivals, nextDates, pickFestival, todayInIndia, type Festival, type FestivalSwitches } from "@/lib/festivals";
import { cn } from "@/lib/utils";

type Choice = "date" | "on" | "off";
const CHOICES: { value: Choice; label: string }[] = [
  { value: "date", label: "By date" },
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];

const shortDate = (day: string) =>
  new Date(`${day}T00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Turns festival banners on and off. The banners themselves are in lib/festivals and components/festival. */
export default function FestivalsPage() {
  const [switches, setSwitches] = useState<FestivalSwitches | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const today = todayInIndia();

  const load = () =>
    fetch("/api/admin/festivals")
      .then((response) => response.json())
      .then((answer) => (answer.success ? (setSwitches(answer.switches), setProblem(null)) : setProblem(answer.error)))
      .catch(() => setProblem("The switches could not be loaded. Check your connection."));
  useEffect(() => void load(), []);

  const save = async (change: { allOff: boolean } | { id: string; choice: Choice }, done: string) => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/festivals", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) });
      const answer = await response.json();
      if (!answer.success) throw new Error(answer.error);
      setSwitches(answer.switches);
      toast.success(done);
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : "This could not be saved.");
    }
    setSaving(false);
  };

  if (!switches) {
    return problem ? (
      <div role="alert" className="rounded-xl border border-border bg-card p-6">
        <p className="text-walnut">{problem}</p>
        <Button variant="quiet" size="touch" className="mt-4" onClick={load}>Try again</Button>
      </div>
    ) : <p role="status" className="p-6 text-muted-foreground">Loading the festivals…</p>;
  }

  const showing = pickFestival(today, switches);
  // Running first, then by date. Those without new dates come last.
  const sorted = [...festivals].sort((a, b) => (nextDates(a, today)?.from ?? "9").localeCompare(nextDates(b, today)?.from ?? "9"));

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-3xl text-walnut">Festivals</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Each banner starts and ends by its dates. &quot;On&quot; shows it now, and &quot;Off&quot; hides it. To get a new banner, ask Claude: &quot;make a banner for …&quot;.
      </p>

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
            showing={festival === showing}
            choice={switches.choices[festival.id] ?? "date"}
            disabled={saving || switches.allOff}
            onChoice={(choice) => save({ id: festival.id, choice }, `${festival.name}: ${CHOICES.find(({ value }) => value === choice)?.label.toLowerCase()}`)}
          />
        ))}
      </ul>
    </div>
  );
}

function FestivalCard({ festival, today, showing, choice, disabled, onChoice }: {
  festival: Festival; today: string; showing: boolean; choice: Choice; disabled: boolean; onChoice: (choice: Choice) => void;
}) {
  const { colours, id, name, title } = festival;
  const Look = LOOKS[festival.look];
  const next = nextDates(festival, today);
  return (
    <li className={cn("overflow-hidden rounded-xl border bg-card", showing ? "border-sage ring-1 ring-sage" : "border-border")}>
      <div className={cn("relative isolate flex h-44 items-end overflow-hidden p-4", colours.words === "light" ? "text-cream" : "text-walnut")} style={{ background: colours.ground }}>
        <div aria-hidden="true" data-still="" className={`${css.moves} absolute inset-0 -z-10`}><Look /></div>
        <p className="font-heading text-2xl leading-tight">{title}</p>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-semibold text-walnut">{name}</h2>
          {showing && <span className="shrink-0 rounded-full bg-sage px-2.5 py-0.5 text-xs font-semibold text-white">On the shop</span>}
        </div>
        <p className="mt-1 text-sm tabular-nums text-muted-foreground">
          {next ? `${shortDate(next.from)} to ${shortDate(next.until)}` : "Needs next year's dates. Ask Claude to add them."}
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
          <a href={`/festival-preview/${id}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline">
            See the page <ExternalLink className="size-4" />
          </a>
        </div>
      </div>
    </li>
  );
}
