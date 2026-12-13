"use client";
import type { RefObject } from "react";
import { gsap, reducedMotion, ScrollTrigger, SplitText, useGSAP } from "./gsap";

/** Scroll-in for a section: [data-split] rises line by line out of a mask (rowan),
    [data-reveal] fades up in batches. Runs once; skipped when motion is reduced. */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (reducedMotion()) return;
      const root = scope.current!;
      // anything already on screen at load stays as server-rendered: re-hiding it would flash and delay LCP
      const onScreen = (el: HTMLElement) => el.getBoundingClientRect().top < innerHeight;
      root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
        if (onScreen(el)) return;
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          aria: "none", // lines stay real text; aria-label on a plain span is invalid ARIA
          onSplit: (s) =>
            gsap.from(s.lines, {
              yPercent: 110,
              duration: 1.1,
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });
      const items = [...root.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => !onScreen(el));
      // opacity only (not visibility): hidden-until-scrolled items must stay keyboard-reachable
      gsap.set(items, { opacity: 0, y: 24 });
      ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, overwrite: true }),
      });
      // tabbing into an unrevealed item shows it at once
      const onFocus = (e: FocusEvent) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>("[data-reveal]");
        if (el) gsap.to(el, { opacity: 1, y: 0, duration: 0.3, overwrite: true });
      };
      root.addEventListener("focusin", onFocus);
      return () => root.removeEventListener("focusin", onFocus);
    },
    { scope },
  );
}
