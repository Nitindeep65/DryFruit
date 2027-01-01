"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Copy, Mail, MessageCircle } from "lucide-react";
import { useFestival } from "@/components/festival/use-festival";
import { Button } from "@/components/ui/button";
import { DateField, today } from "@/components/ui/date-field";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { SHOP } from "@/lib/shop-facts";
import { enquiryLink, whatsappLink } from "@/lib/shop-rules";
import { useShopRules } from "@/lib/use-shop-rules";
import { cn } from "@/lib/utils";

const OCCASIONS = ["A wedding", "Diwali", "Eid or Ramadan", "A birthday", "A thank you", "Gifts from work", "Something else"];
/** The running festival comes first. */
const occasionsOf = (festival: string | null | undefined) => [
  { value: "", label: "Not decided yet" },
  ...[...new Set([...(festival ? [festival] : []), ...OCCASIONS])].map((name) => ({ value: name, label: name })),
];

const INSIDE_LENGTH = 500;

type Errors = Partial<Record<string, string>>;
type Result = { kind: "opened" | "copied" | "by-hand"; text: string } | null;

/** Reads the form. Gives back what to fix, or the finished text. */
function readForm(form: HTMLFormElement) {
  const data = new FormData(form);
  const read = (name: string) => String(data.get(name) ?? "").replace(/\r\n/g, "\n").trim();
  const errors: Errors = {};

  const boxes = Number(read("Boxes").replace(/[\s,]/g, ""));
  if (!read("Boxes")) errors.Boxes = "Write how many boxes you need.";
  else if (!Number.isInteger(boxes) || boxes < 1) errors.Boxes = "Write a whole number, for example 25.";

  const date = read("Date");
  if (date && date < today()) errors.Date = "This day has passed. Choose a later one.";

  const budget = read("Budget").replace(/^(₹|rs\.?|inr)\s*/i, "");
  if (budget && !/\d/.test(budget)) errors.Budget = "Write an amount in rupees, for example 800.";

  if (!read("Name")) errors.Name = "Write your name.";

  const contact = read("Contact");
  const isEmail = /^\S+@\S+\.\S+$/.test(contact);
  const isMobile = /^(\+?91|0)?[6-9]\d{9}$/.test(contact.replace(/[\s().-]/g, ""));
  if (!contact) errors.Contact = "Write a phone number or an email address.";
  else if (!isEmail && !isMobile) {
    errors.Contact = contact.includes("@") ? "Check the email address, for example name@example.com." : "Write a 10-digit mobile number or an email address.";
  }

  const open = "not decided yet";
  const count = boxes.toLocaleString("en-IN");
  const subject = `Price for ${count} gift ${boxes === 1 ? "box" : "boxes"}`;
  const text = [
    `Hello ${SHOP.name},`,
    "",
    "I would like a price for gift boxes.",
    "",
    `Occasion: ${read("Occasion") || open}`,
    `Number of boxes: ${count}`,
    `Date needed: ${date ? new Date(`${date}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : open}`,
    `Budget per box: ${budget ? `₹${budget}` : open}`,
    `What should be inside: ${read("Inside") || open}`,
    "",
    `Name: ${read("Name")}`,
    `Phone or email: ${contact}`,
  ].join("\n");

  return { errors, subject, text };
}

/**
 * Fills "What should be inside?" from a link such as /gifting?inside=walnuts#enquiry. What the shopper
 * wrote stays. A part of its own, so that only this waits for the address and the page is still built once.
 */
function FillFromLink() {
  const inside = (useSearchParams().get("inside") ?? "").replace(/[^\P{C}\n]/gu, "").trim().slice(0, INSIDE_LENGTH);
  const filled = useRef("");
  useEffect(() => {
    const field = document.getElementById("gift-Inside") as HTMLTextAreaElement | null;
    if (!inside || !field || inside === filled.current) return;
    const written = field.value.trim();
    const own = written === filled.current || written === inside ? "" : written;
    field.value = [own, inside].filter(Boolean).join("\n").slice(0, INSIDE_LENGTH);
    filled.current = inside;
  }, [inside]);
  return null;
}

/**
 * Writes the enquiry for the shopper, who then sends it from their own mail app.
 * The shop's server gets nothing, so the page never says "sent".
 */
export function GiftingEnquiryForm() {
  const { email, whatsapp } = useShopRules();
  const festival = useFestival();
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<Result>(null);

  /** The finished text, or null after showing what to fix. */
  const finish = (form: HTMLFormElement) => {
    const { errors, ...enquiry } = readForm(form);
    setErrors(errors);
    setResult(null);
    const [first] = Object.keys(errors);
    if (!first) return enquiry;
    // After the messages are drawn, so a screen reader reads them with the field.
    requestAnimationFrame(() => (form.elements.namedItem(first) as HTMLElement).focus());
    return null;
  };

  const openMail = (form: HTMLFormElement) => {
    const enquiry = finish(form);
    if (!enquiry) return;
    window.location.href = enquiryLink({ email }, enquiry.subject, enquiry.text.replaceAll("\n", "\r\n"));
    setResult({ kind: "opened", text: enquiry.text });
  };

  const copy = async (form: HTMLFormElement) => {
    const enquiry = finish(form);
    if (!enquiry) return;
    const text = `To: ${email}\nSubject: ${enquiry.subject}\n\n${enquiry.text}`;
    try {
      await navigator.clipboard.writeText(text);
      setResult({ kind: "copied", text });
    } catch {
      setResult({ kind: "by-hand", text });
    }
  };

  const openWhatsApp = (form: HTMLFormElement) => {
    const enquiry = finish(form);
    if (enquiry && whatsapp) window.open(whatsappLink(whatsapp, enquiry.text), "_blank", "noopener");
  };

  const changed = (name: string) => {
    setResult(null);
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  };

  /** What every field needs to show and announce its error. */
  const field = (name: string) => ({
    name,
    id: `gift-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `gift-${name}-error` : undefined,
  });

  return (
    // Before the page is ready, the browser itself opens the mail app: no answer ends up in the page address.
    <form
      noValidate
      action={`mailto:${email}?subject=Gift%20boxes`}
      method="post"
      encType="text/plain"
      onSubmit={(event) => { event.preventDefault(); openMail(event.currentTarget); }}
      onChange={(event) => changed((event.target as unknown as HTMLInputElement).name)}
      className="rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="How many boxes?" name="Boxes" error={errors.Boxes}>
          <Input {...field("Boxes")} inputMode="numeric" autoComplete="off" maxLength={7} className={fieldStyle} />
        </Field>
        <Field label="What is it for?" name="Occasion" optional>
          <SelectField {...field("Occasion")} title="What is it for?" options={occasionsOf(festival?.occasion)} onValueChange={() => changed("Occasion")} className={fieldStyle} />
        </Field>
        <Field label="Needed by" name="Date" optional error={errors.Date}>
          <DateField {...field("Date")} title="Needed by" onValueChange={() => changed("Date")} className={fieldStyle} />
        </Field>
        <Field label="Budget for one box, in ₹" name="Budget" optional error={errors.Budget}>
          <Input {...field("Budget")} inputMode="numeric" autoComplete="off" maxLength={40} className={fieldStyle} />
        </Field>
        <Field label="What should be inside?" name="Inside" optional className="sm:col-span-2">
          <Textarea {...field("Inside")} maxLength={INSIDE_LENGTH} rows={3} placeholder="For example walnuts, almonds and dates" className={cn(fieldStyle, "h-auto min-h-24 py-3")} />
          <Suspense><FillFromLink /></Suspense>
        </Field>
        <Field label="Your name" name="Name" error={errors.Name}>
          <Input {...field("Name")} autoComplete="name" maxLength={80} className={fieldStyle} />
        </Field>
        <Field label="Phone or email" name="Contact" error={errors.Contact}>
          <Input {...field("Contact")} inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={120} className={fieldStyle} />
        </Field>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button type="submit" data-count="contact" variant="cta" size="xl"><Mail /> Write the email</Button>
        {whatsapp && (
          <Button type="button" data-count="contact" variant="quiet" size="xl" onClick={(event) => openWhatsApp(event.currentTarget.form!)}><MessageCircle /> Write on WhatsApp</Button>
        )}
        <Button type="button" variant="quiet" size="xl" onClick={(event) => copy(event.currentTarget.form!)}><Copy /> Copy the text</Button>
      </div>

      <div role="status" className="mt-4 text-base leading-relaxed text-walnut empty:hidden">
        {result?.kind === "opened" && (
          <p className="rounded-lg bg-sand p-4">Your mail app should be open now. Read the email and press send there. If nothing opened, use “Copy the text”.</p>
        )}
        {result?.kind === "copied" && (
          <p className="rounded-lg bg-sand p-4">Copied. Paste it into an email to <strong className="font-semibold break-words">{email}</strong> and send it.</p>
        )}
        {result?.kind === "by-hand" && (
          <div className="rounded-lg bg-sand p-4">
            <label htmlFor="gift-text">Your browser did not let us copy. Copy this text and send it to <strong className="font-semibold break-words">{email}</strong>.</label>
            <Textarea id="gift-text" readOnly value={result.text} rows={8} onFocus={(event) => event.target.select()} className={cn(fieldStyle, "mt-3 h-auto py-3")} />
          </div>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Your mail app opens with your answers. Nothing is sent until you press send. No mail app? Copy the text and send it to{" "}
        <a href={`mailto:${email}`} className="font-semibold text-terracotta underline underline-offset-4">{email}</a>.
      </p>
    </form>
  );
}

// Room above and below, so the bars at the edges never cover a field that gets the focus.
const fieldStyle = "h-12 scroll-mt-36 scroll-mb-28 rounded-lg border-walnut/30 bg-card px-3.5 text-base text-walnut md:text-base";

function Field({ label, name, optional, error, className, children }: {
  label: string;
  name: string;
  optional?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={`gift-${name}`} className="mb-1.5 block text-base font-semibold text-walnut">
        {label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
      {error && <p id={`gift-${name}-error`} className="mt-1.5 text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
