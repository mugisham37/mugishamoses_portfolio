// Client-only: import from "use client" modules. Registers plugins once.
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
gsap.defaults({ ease: "expo.out", duration: 0.8 });

export const EASE = {
  out: "cubic-bezier(0.22,1,0.36,1)", // from: rowan
  inout: "cubic-bezier(0.76,0,0.24,1)", // from: rowan
} as const;

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
