import { Ban, CheckCircle2, CircleDashed, Package, Sparkle, Truck } from "lucide-react";
import { STAGES, type Stage } from "@/lib/order-stage";
import { cn } from "@/lib/utils";

const looks: Record<Stage, { icon: typeof Package; style: string }> = {
  new: { icon: Sparkle, style: "bg-terracotta text-white" },
  processing: { icon: Package, style: "bg-terracotta/10 text-terracotta-dark" },
  shipped: { icon: Truck, style: "bg-sand text-walnut" },
  delivered: { icon: CheckCircle2, style: "bg-sage/12 text-sage" },
  unpaid: { icon: CircleDashed, style: "bg-muted text-muted-foreground" },
  cancelled: { icon: Ban, style: "bg-muted text-muted-foreground" },
};

/** Where an order stands, as a word with its sign. */
export function StageTag({ stage, className }: { stage: Stage; className?: string }) {
  const { icon: Icon, style } = looks[stage];
  return <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold whitespace-nowrap", style, className)}><Icon className="size-3.5" aria-hidden="true" /> {STAGES[stage]}</span>;
}
