"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { countClick, countPage, countStep, countVisit, sendWhenLeaving } from "@/lib/count";
import { useCart } from "@/lib/store";
import { clickOn, sourceOfVisit, stepsOf } from "@/lib/traffic";

/** Pressing one of these does something. */
const PRESSABLE = "a[href], button, summary, [role=button], [role=tab], [role=option], [role=menuitem], [role=checkbox], [role=switch], [role=radio]";

/**
 * Counts visits, pages and clicks for the admin's Analytics page, as totals per day without anything
 * about the visitor. What is counted is listed in lib/traffic.ts.
 */
export function VisitCounter() {
  const pathname = usePathname();
  const started = useRef(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    const count = () => {
      if (!started.current) {
        started.current = true;
        const [load] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
        const from = load?.type === "reload" || load?.type === "back_forward" ? null : sourceOfVisit(document.referrer, location.href);
        if (from) countVisit(from);
        else {
          // The visit goes on after a reload. What it had reached is not counted again.
          for (const step of stepsOf(pathname)) countStep(step, true);
          if (useCart.getState().items.length > 0) countStep("cart", true);
        }
      }
      if (lastPath.current === pathname) return;
      lastPath.current = pathname;
      countPage(pathname);
      for (const step of stepsOf(pathname)) countStep(step);
    };
    // Chrome may load a page before the visitor has chosen it. That is not a visit yet.
    if (!(document as Document & { prerendering?: boolean }).prerendering) return count();
    document.addEventListener("prerenderingchange", count, { once: true });
    return () => document.removeEventListener("prerenderingchange", count);
  }, [pathname]);

  useEffect(() => sendWhenLeaving(), []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const pressed = event.isTrusted && event.target instanceof Element ? event.target.closest(PRESSABLE) : null;
      if (!pressed) return;
      const mark = pressed.closest<HTMLElement>("[data-count]")?.dataset.count;
      countClick(clickOn({ mark, href: pressed.getAttribute("href"), path: location.pathname }));
    };
    // Before the page handles it, because the pressed part may be gone afterwards.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
