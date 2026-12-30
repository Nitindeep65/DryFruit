import { cn } from "@/lib/utils";

export const ARCH = "M0 1V.3C0 .245.035.215.08.2 .08.15.15.118.225.115 .25.07.335.05.41.045 .45.035.485.02.5 0 .515.02.55.035.59.045 .665.05.75.07.775.115 .85.118.92.15.92.2 .965.215 1 .245 1 .3V1Z";

/** The window arch of old Kashmiri houses around a picture. Set its width and an aspect of about 3/4.4. */
export function Arch({ children, line = "var(--earth)", className }: { children: React.ReactNode; line?: string; className?: string }) {
  return (
    <span className={cn("relative block aspect-[3/4.4]", className)}>
      <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <path d={ARCH} fill="none" stroke={line} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <clipPath id="arch" clipPathUnits="objectBoundingBox"><path d={ARCH} /></clipPath>
      </svg>
      <span className="absolute inset-[4%] bottom-0 overflow-hidden [clip-path:url(#arch)]">{children}</span>
    </span>
  );
}
