"use client";
import { useRef } from "react";
import { Button } from "@/components/atoms/Button";
import { IconButton } from "@/components/atoms/IconButton";
import type { IconName } from "@/components/atoms/Icon";
import { ParticleField, type ParticleControls } from "@/components/effects/ParticleField";
import { BOOKING_URL } from "@/content/contact";
import { site } from "@/content/site";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useMedia } from "@/lib/useMedia";

const PORTRAIT = site.portrait;
const SOCIAL_ICON: Record<string, IconName> = { GitHub: "github", LinkedIn: "linkedin", X: "x", Instagram: "instagram" };

/* D9 · 04 right column: small dust portrait card, email, book-a-call, socials. */
export function ContactAside() {
  const controls = useRef<ParticleControls>({ assemble: 0, disperse: 0 });
  const motion = useMedia("(prefers-reduced-motion: no-preference)", false);
  useGSAP(() => {
    if (reducedMotion()) controls.current.assemble = 1;
    else gsap.to(controls.current, { assemble: 1, duration: 2.4, ease: "power2.inOut", delay: 0.3 });
  });
  return (
    <aside className="flex flex-col gap-5">
      <div className="relative isolate aspect-[4/5] overflow-hidden rounded-lg border border-line bg-surface/40 max-lg:hidden">
        {motion ? (
          <ParticleField
            src={PORTRAIT}
            controls={controls}
            layout={(w, h, a) => [(w - h * 0.95 * a) / 2, h * 0.05, h * 0.95 * a, h * 0.95]}
            className="absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- decorative still for reduced motion
          <img src={PORTRAIT} alt="" className="absolute inset-0 -z-10 size-full object-contain mix-blend-screen" />
        )}
      </div>
      <a href={`mailto:${site.email}`} data-cursor="link" className="font-mono text-[1.05rem] text-bone hover:text-yellow">{site.email}</a>
      <div>
        <Button href={BOOKING_URL} variant="outline" size="sm" arrow="arrow-up-right" arrowStyle="inline">Book a call</Button>
      </div>
      <ul className="flex gap-3">
        {site.socials.map((s) => (
          <li key={s.label}><IconButton href={s.href} icon={SOCIAL_ICON[s.label] ?? "arrow-up-right"} label={s.label} size="sm" /></li>
        ))}
      </ul>
    </aside>
  );
}
