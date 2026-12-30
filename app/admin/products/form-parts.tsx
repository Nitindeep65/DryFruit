import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export const fieldStyle = "h-12 rounded-lg border-walnut/30 bg-card px-3.5 text-base text-walnut md:text-base";

export function Part({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-lg font-semibold text-walnut">{title}</h3>
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Something to look at before saving. It does not stop anyone. */
export function Hint({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-terracotta/35 bg-terracotta/5 px-3.5 py-3 text-base text-walnut">
      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-terracotta" aria-hidden="true" />
      <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

type FieldProps = { id: string; "aria-invalid"?: true; "aria-describedby"?: string };

/** A label, the field, and below it an error or a hint. */
export function TextField({ id, label, error, hint, className, children }: { id: string; label: string; error?: string; hint?: React.ReactNode; className?: string; children: (field: FieldProps) => React.ReactNode }) {
  const note = error || hint;
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-base font-medium text-walnut">{label}</label>
      {children({ id, ...(error && { "aria-invalid": true }), ...(note && { "aria-describedby": `${id}-note` }) })}
      {note && <p id={`${id}-note`} className={cn("mt-1.5 text-sm", error ? "font-medium text-destructive" : "text-muted-foreground")}>{note}</p>}
    </div>
  );
}
