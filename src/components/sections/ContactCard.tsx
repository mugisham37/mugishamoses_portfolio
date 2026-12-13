"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import type { IconName } from "@/components/atoms/Icon";
import { IconButton } from "@/components/atoms/IconButton";
import { Label } from "@/components/atoms/Label";
import { Script } from "@/components/atoms/Script";
import { ParticleField, type ParticleControls } from "@/components/effects/ParticleField";
import { site } from "@/content/site";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useMedia } from "@/lib/useMedia";
import { useReveal } from "@/lib/useReveal";

const PORTRAIT = site.portrait;
const SOCIAL_ICON: Record<string, IconName> = { GitHub: "github", LinkedIn: "linkedin", X: "x", Instagram: "instagram" };

/* D5 closing card: invitation on the left, the face re-assembling from dust on the
   right as the card scrolls in (bookends the hero). */
export function ContactCard() {
  const root = useRef<HTMLElement>(null);
  const controls = useRef<ParticleControls>({ assemble: 0, disperse: 0 });
  const motion = useMedia("(prefers-reduced-motion: no-preference)", false);
  const [copied, setCopied] = useState(false);
  useReveal(root);

  useGSAP(
    () => {
      if (reducedMotion()) {
        controls.current.assemble = 1;
        return;
      }
      gsap.to(controls.current, {
        assemble: 1,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 90%", end: "top 30%", scrub: 0.8 },
      });
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      location.href = `mailto:${site.email}`; // clipboard blocked: fall back to the mail client
    }
  };

  return (
    <section ref={root} aria-labelledby="contact-title" className="gutter pt-[clamp(3rem,6vw,4.5rem)] pb-6">
      <div className="relative isolate overflow-hidden rounded-xl border border-line bg-[radial-gradient(120%_90%_at_80%_50%,#141416_0%,var(--color-void)_70%)]">
        {motion ? (
          <ParticleField
            src={PORTRAIT}
            controls={controls}
            layout={(w, h, a) => {
              // phone: face sits in the padded bottom band under the text
              const ph = w < 768 ? h * 0.42 : h * 1.05;
              const pw = ph * a;
              return w < 768 ? [w - pw * 0.9, h - ph, pw, ph] : [w - pw * 0.95, -h * 0.02, pw, ph];
            }}
            className="peer absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- decorative still for reduced motion
          <img src={PORTRAIT} alt="" className="absolute right-0 bottom-0 -z-10 h-full mix-blend-screen opacity-80" />
        )}
        <div className="relative max-w-[40rem] p-[clamp(1.5rem,4vw,2.75rem)] max-md:pb-[78%]">
          <Label className="text-bone">05 — Contact</Label>
          <h2 id="contact-title" className="mt-5 font-serif text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98]">
            <span data-split className="block">Good ideas. Bad ideas.</span>
            <span data-reveal className="block">
              <Script className="mr-[0.25em] inline-block -rotate-6 text-[1.1em]">truly</Script>All welcome.
            </span>
          </h2>
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact">Let&rsquo;s talk</Button>
            <Button variant="outline" arrow={copied ? "check" : "copy"} arrowStyle="inline" onClick={copy}>
              {copied ? "Copied" : "Copy email"}
            </Button>
          </div>
          <a data-reveal data-cursor="link" href={`mailto:${site.email}`} className="mt-5 inline-block font-mono text-[1.05rem] text-bone/90 underline-offset-4 hover:underline">
            {site.email}
          </a>
          <ul data-reveal className="mt-5 flex gap-3">
            {site.socials.map((s) => (
              <li key={s.label}>
                <IconButton href={s.href} icon={SOCIAL_ICON[s.label] ?? "arrow-up-right"} label={s.label} />
              </li>
            ))}
          </ul>
          <span className="sr-only" role="status">{copied ? "Email copied" : ""}</span>
        </div>
      </div>
    </section>
  );
}
