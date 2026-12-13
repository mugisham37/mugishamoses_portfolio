"use client";
import { useRef } from "react";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";

/** Number that counts up once when scrolled in; final value is server-rendered (no-JS safe). */
export function CountUp({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => `${prefix}${n.toFixed(decimals)}${suffix}`;
  useGSAP(() => {
    if (reducedMotion()) return;
    const o = { n: 0 };
    gsap.to(o, {
      n: value,
      duration: 1.6,
      ease: "expo.out",
      scrollTrigger: { trigger: el.current, start: "top 90%", once: true },
      onUpdate: () => {
        el.current!.textContent = fmt(o.n);
      },
    });
    el.current!.textContent = fmt(0);
  });
  return (
    <span ref={el} className="tabular-nums">
      {fmt(value)}
    </span>
  );
}
