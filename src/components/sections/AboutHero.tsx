"use client";
import { useRef } from "react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Label } from "@/components/atoms/Label";
import { Script } from "@/components/atoms/Script";
import { StatusDot } from "@/components/atoms/StatusDot";
import { ParticleField, type ParticleControls } from "@/components/effects/ParticleField";
import { bio } from "@/content/about";
import { site } from "@/content/site";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useMedia } from "@/lib/useMedia";
import { useReveal } from "@/lib/useReveal";

const PORTRAIT = site.portrait;

/* D8 hero: ghost "MOSES" behind the title, bio + CTAs left, the dust portrait in a
   card on the right with a yellow "hi, i'm moses" signature. */
export function AboutHero() {
  const root = useRef<HTMLElement>(null);
  const controls = useRef<ParticleControls>({ assemble: 0, disperse: 0 });
  const motion = useMedia("(prefers-reduced-motion: no-preference)", false);
  useReveal(root);

  useGSAP(
    () => {
      if (reducedMotion()) {
        controls.current.assemble = 1;
        return;
      }
      gsap.to(controls.current, { assemble: 1, duration: 2.6, ease: "power2.inOut", delay: 0.2 });
      gsap.from("[data-sign]", { clipPath: "inset(0 100% 0 0)", duration: 1.4, ease: "power2.inOut", delay: 1.6 });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="about-title" className="relative gutter grid gap-10 overflow-hidden pt-28 pb-12 md:pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <span aria-hidden className="pointer-events-none absolute top-16 left-[var(--spacing-gutter)] font-serif text-[clamp(7rem,19vw,17rem)] leading-none text-bone/[.045] uppercase select-none">
        {site.name}
      </span>
      <div className="relative">
        <Heading as="h1" size="display" sup="me" id="about-title" data-split>
          About
        </Heading>
        <p data-reveal className="mt-6 max-w-[46ch] text-body text-bone/85">{bio}</p>
        <div data-reveal className="mt-8 flex flex-wrap gap-3">
          {/* shortcut: /cv.pdf not provided yet — drop the file into public/ */}
          <Button href="/cv.pdf" arrow="arrow-up-right" arrowStyle="inline" download>Download CV</Button>
          <Button href="/contact" variant="outline" arrow="arrow-up-right" arrowStyle="inline">Let&rsquo;s talk</Button>
        </div>
        {site.available && <StatusDot className="mt-5" />}
      </div>

      <figure className="relative isolate aspect-[4/4.4] w-full max-w-[30rem] justify-self-end overflow-hidden rounded-lg border border-line bg-[radial-gradient(90%_70%_at_50%_40%,#141416,var(--color-void))] max-lg:justify-self-center">
        {motion ? (
          <ParticleField
            src={PORTRAIT}
            controls={controls}
            layout={(w, h, a) => {
              const ph = h * 1.02;
              return [(w - ph * a) / 2 + w * 0.06, h * 0.02, ph * a, ph];
            }}
            className="absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- decorative still for reduced motion
          <img src={PORTRAIT} alt="" className="absolute inset-0 -z-10 size-full object-contain mix-blend-screen" />
        )}
        <figcaption className="absolute right-5 bottom-4 text-right">
          <span data-sign className="block">
            <Script className="inline-block -rotate-12 text-[clamp(2rem,3.4vw,2.8rem)]">hi, i&rsquo;m {site.name.toLowerCase()}</Script>
          </span>
          <Label className="mt-2 block text-bone/80">{site.city}, Rwanda</Label>
        </figcaption>
        <span aria-hidden className="absolute top-[52%] left-[12%] text-bone/60">+</span>
      </figure>
    </section>
  );
}
