import { useEffect, type RefObject } from "react";

/**
 * For a bar that is fixed to the bottom of the screen: tells the page how high it is, as
 * --buy-bar. The cookie notice, messages and the footer keep clear of the bar by it. The
 * height is 0 where the bar is hidden or stands in the page.
 */
export function useBarHeight(bar: RefObject<HTMLElement | null>, shown: boolean) {
  useEffect(() => {
    const element = bar.current;
    if (!shown || !element) return;
    const page = document.documentElement.style;
    const measure = () => page.setProperty("--buy-bar", getComputedStyle(element.closest("[data-bar]") ?? element).position === "fixed" ? `${element.offsetHeight}px` : "0px");
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      page.setProperty("--buy-bar", "0px");
    };
  }, [bar, shown]);
}
