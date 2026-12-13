"use client";
import { useRef } from "react";
import { Button } from "@/components/atoms/Button";
import { Label } from "@/components/atoms/Label";
import { Script } from "@/components/atoms/Script";
import { ParticleField, type ParticleControls } from "@/components/effects/ParticleField";
import { site } from "@/content/site";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useMedia } from "@/lib/useMedia";

const PORTRAIT = site.portrait;

/* D9 · 06 — 404: the face forms, then keeps half-dissolving like a bad signal. */
export function NotFoundScene() {
  const root = useRef<HTMLElement>(null);
  const controls = useRef<ParticleControls>({ assemble: 0, disperse: 0 });
  const motion = useMedia("(prefers-reduced-motion: no-preference)", false);

  useGSAP(
    () => {
      if (reducedMotion()) {
        controls.current.assemble = 1;
        return;
      }
      gsap
        .timeline()
        .to(controls.current, { assemble: 1, duration: 2, ease: "power2.inOut" })
        .to(controls.current, { disperse: 0.16, duration: 2.8, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.from("[data-in]", { autoAlpha: 0, y: 20, stagger: 0.12, delay: 0.6 });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate flex min-h-svh flex-col items-center justify-center gutter text-center">
      {motion && (
        <ParticleField
          src={PORTRAIT}
          controls={controls}
          layout={(w, h, a) => {
            const ph = Math.min(h * 0.85, (w * 0.9) / a);
            return [(w - ph * a) / 2, (h - ph) / 2 - h * 0.04, ph * a, ph];
          }}
          className="absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-70"
        />
      )}
      <h1 data-in className="font-serif text-[clamp(7rem,20vw,14rem)] leading-none">404</h1>
      <p data-in className="-mt-[0.4em]">
        <Script className="inline-block -rotate-12 text-[clamp(2.8rem,6vw,4.5rem)]">lost in the noise</Script>
      </p>
      <div data-in className="mt-10">
        <Button href="/">Back home</Button>
      </div>
      <Label as="p" className="mt-10 text-bone/70">This page drifted away</Label>
    </section>
  );
}
