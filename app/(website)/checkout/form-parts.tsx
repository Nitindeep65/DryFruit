"use client";

import { useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { SelectField as Select } from "@/components/ui/select-field";
import { cn } from "@/lib/utils";

const fieldStyle =
  "h-12 w-full scroll-mt-32 scroll-mb-32 rounded-lg border-walnut/50 bg-card px-3.5 text-base text-walnut md:text-base focus-visible:border-walnut";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** Everything else is needed for the order, so only the exception is marked. */
  optional?: boolean;
  className?: string;
}

const describedBy = ({ id, error, hint }: FieldProps) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

/** A field with its label above it. Below it comes a hint, or what is wrong and how to fix it. */
function Field({ id, label, error, hint, optional, className, children }: FieldProps & { children: React.ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-walnut">
        {label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm leading-snug text-destructive">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm leading-snug text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({ label, error, hint, optional, className, ...input }: FieldProps & Omit<React.ComponentProps<"input">, "id">) {
  const field = { id: input.id, label, error, hint, optional, className };
  return (
    <Field {...field}>
      <Input {...input} required={!optional} aria-invalid={Boolean(error)} aria-describedby={describedBy(field)} className={fieldStyle} />
    </Field>
  );
}

export function SelectField({ label, error, hint, optional, className, ...select }: FieldProps & Omit<React.ComponentProps<typeof Select>, "id" | "title">) {
  const field = { id: select.id, label, error, hint, optional, className };
  return (
    <Field {...field}>
      <Select {...select} title={label} required={!optional} aria-invalid={Boolean(error)} aria-describedby={describedBy(field)} className="scroll-mt-32 scroll-mb-32" />
    </Field>
  );
}

/**
 * The title of a screen that takes the place of another one. With `announce` the page
 * goes back to its top and the title gets the focus, so nobody is left at the old button.
 */
export function ScreenTitle({ announce = true, className, ...props }: { announce?: boolean } & React.ComponentProps<"h1">) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!announce) return;
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [announce]);
  return (
    <h1
      ref={title}
      tabIndex={-1}
      className={cn("font-heading text-[2rem] leading-[1.15] text-walnut outline-none sm:text-[2.5rem]", className)}
      {...props}
    />
  );
}

/** For a screen with one short message: sign in, an empty cart, an order that is placed. */
export function MessageScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[60svh] w-full max-w-lg flex-col justify-center px-4 py-12 sm:px-6">
      {children}
    </div>
  );
}
