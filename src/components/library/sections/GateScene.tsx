"use client";
import { useRef } from "react";
import { ParticleField, type ParticleControls } from "@/components/effects/ParticleField";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useMedia } from "@/lib/useMedia";

/** D28 — a particle book (gate) or padlock (denied) that gathers, then breathes. */
export function GateScene({ shape, className }: { shape: "book" | "padlock"; className?: string }) {
  const controls = useRef<ParticleControls>({ assemble: 0, disperse: 0 });
  const motion = useMedia("(prefers-reduced-motion: no-preference)", false);

  useGSAP(() => {
    if (reducedMotion()) {
      controls.current.assemble = 1;
      return;
    }
    gsap.to(controls.current, { assemble: 1, duration: 2.2, ease: "power2.inOut" });
  });

  if (!motion)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/gate/${shape}.svg`} alt="" className={`${className} object-contain opacity-30 mix-blend-screen`} />;
  return (
    <ParticleField
      src={`/gate/${shape}.svg`}
      controls={controls}
      layout={(w, h, a) => {
        const ph = Math.min(h * 0.9, (w * 0.8) / a);
        return [(w - ph * a) / 2, (h - ph) / 2, ph * a, ph];
      }}
      className={`${className} opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-90`}
    />
  );
}
