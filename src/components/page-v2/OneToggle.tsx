"use client";

import { useEffect } from "react";

/** Toggle buttons on the redesigned pages that are not <details>: curriculum terms and the text block above the footer. */
const BUTTONS = [".nx-seo-btn", ".nx-cterm-h"];
const TOGGLES = ["details > summary", ...BUTTONS].join(",");
const OPEN = ["details[open] > summary", ...BUTTONS.map((b) => `${b}[aria-expanded="true"]`)].join(",");

/**
 * Only one toggle is open at a time on a redesigned page: opening one closes the rest.
 * The toggle just tapped keeps its place on screen while the others close.
 */
export default function OneToggle() {
  useEffect(() => {
    let raf = 0;
    const stop = () => cancelAnimationFrame(raf);

    const hold = (el: HTMLElement, y: number) => {
      const end = performance.now() + 650;
      stop();
      const step = () => {
        const d = el.getBoundingClientRect().top - y;
        if (Math.abs(d) > 0.5) window.scrollBy({ top: d, behavior: "instant" });
        if (performance.now() < end) raf = requestAnimationFrame(step);
      };
      step();
    };

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(TOGGLES);
      if (!el) return;
      const wasOpen = el.tagName === "SUMMARY" ? (el.parentElement as HTMLDetailsElement).open : el.getAttribute("aria-expanded") === "true";
      if (wasOpen) return;
      const y = el.getBoundingClientRect().top;
      setTimeout(() => {
        document.querySelectorAll<HTMLElement>(OPEN).forEach((o) => {
          if (o !== el && o.offsetParent) o.click();
        });
        hold(el, y);
      }, 0);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      stop();
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, []);
  return null;
}
