"use client";
import { useRef } from "react";
import { Button } from "@/components/atoms/Button";
import { IndexCounter } from "@/components/atoms/IndexCounter";
import { Label } from "@/components/atoms/Label";
import { LocalTime } from "@/components/atoms/LocalTime";
import { Script } from "@/components/atoms/Script";
import { StatusDot } from "@/components/atoms/StatusDot";
import { ParticleField, type ParticleControls } from "@/components/effects/ParticleField";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMedia } from "@/lib/useMedia";

const PORTRAIT = site.portrait;

/* D2: portrait fills the right side, full height, cropped at the chest.
   Phone (D10 · 01): wide, upper half of the screen. */
const layout = (w: number, h: number, aspect: number): [number, number, number, number] => {
  if (w < 768) {
    // face fills the top, never taller than ~58% so the copy below stays clear
    const bh = Math.min((w * 1.02) / aspect, h * 0.58);
    const bw = bh * aspect;
    return [(w - bw) / 2 + w * 0.03, h * 0.07, bw, bh];
  }
  const bh = h * 1.02;
  const bw = bh * aspect;
  return [Math.max(w * 0.4, w - bw - w * 0.02), h * 0.01, bw, bh];
};

/* crosshair marks over the portrait — positions measured from D2 (% of the frame) */
const MARKS = [
  [38.7, 20],
  [32, 40.6],
  [44.4, 74.5],
  [92.2, 33.2],
  [93.5, 58.4],
  [71, 12],
] as const;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const controls = useRef<ParticleControls>({ assemble: 0, disperse: 0 });
  const motion = useMedia("(prefers-reduced-motion: no-preference)");

  useGSAP(
    () => {
      if (motion === null) return;
      const q = gsap.utils.selector(root);
      const reveal = q("[data-reveal]");

      if (!motion) {
        controls.current.assemble = 1;
        gsap.set(reveal, { autoAlpha: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      document.fonts.ready.then(() => {
        gsap.set(reveal, { autoAlpha: 1 });
        tl.to(controls.current, { assemble: 1, duration: 2.8, ease: "power2.inOut" }, 0)
          .from(q("[data-intro] > *"), { yPercent: 100, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.9)
          .fromTo(
            q("[data-script]"),
            { clipPath: "inset(-20% 100% -20% 0%)" },
            { clipPath: "inset(-20% -5% -20% 0%)", duration: 1.3, ease: "power3.inOut" },
            1.2,
          )
          .from(q("[data-cta]"), { autoAlpha: 0, y: 14, duration: 1 }, 1.9)
          .from(q("[data-foot] > *"), { autoAlpha: 0, y: 10, duration: 0.9, stagger: 0.07 }, 2.1)
          .from(q("[data-mark]"), { autoAlpha: 0, scale: 0.4, duration: 0.8, stagger: 0.06 }, 2.2);
      });

      // leaving: pinned while the face blows apart and the copy lifts away (scrubbed), then releases
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=75%", scrub: 0.6, pin: true } })
        .to(controls.current, { disperse: 1, ease: "none" }, 0)
        .to(q("[data-leave]"), { y: () => -innerHeight * 0.08, ease: "none" }, 0)
        .to(q("[data-leave], [data-mark]"), { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, 0);

      // crosshairs drift against the pointer, a little parallax depth
      const marks = q("[data-mark]");
      const xs = marks.map((m) => gsap.quickTo(m, "x", { duration: 1.2, ease: "power3.out" }));
      const ys = marks.map((m) => gsap.quickTo(m, "y", { duration: 1.2, ease: "power3.out" }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5;
        const ny = e.clientY / innerHeight - 0.5;
        marks.forEach((_, i) => {
          const depth = 10 + (i % 3) * 8;
          xs[i](-nx * depth);
          ys[i](-ny * depth);
        });
      };
      addEventListener("pointermove", onMove, { passive: true });
      return () => {
        removeEventListener("pointermove", onMove);
      };
    },
    { scope: root, dependencies: [motion] },
  );

  return (
    <section
      ref={root}
      data-cursor="scroll"
      aria-label="Introduction"
      className="relative isolate h-svh min-h-[640px] overflow-hidden bg-void"
    >
      {/* soft wide glow behind the face (D2: bone at ~6%) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[70%] bg-[radial-gradient(closest-side,rgba(237,234,228,0.06),transparent)] max-md:inset-x-0 max-md:top-0 max-md:h-[60%] max-md:w-full" />

      {motion && (
        <ParticleField
          src={PORTRAIT}
          controls={controls}
          layout={layout}
          className="peer absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100"
        />
      )}
      {/* still portrait: only when motion is reduced or WebGL is unavailable; screen blend drops its black */}
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative fallback layer */}
      <img
        src={PORTRAIT}
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 -z-10 h-full w-auto object-contain opacity-90 mix-blend-screen max-md:top-[6%] max-md:right-auto max-md:left-0 max-md:h-auto max-md:w-full ${motion === false ? "block" : "hidden"}`}
      />
      {/* phone: darken under the copy so it reads over the particles */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[58%] bg-gradient-to-t from-void via-void/85 to-transparent md:hidden" />

      {MARKS.map(([x, y], i) => (
        <span
          key={i}
          data-mark
          data-reveal
          aria-hidden="true"
          className="invisible absolute size-4 text-bone/35 max-md:hidden"
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <span className="absolute top-1/2 left-0 h-px w-full bg-current" />
          <span className="absolute top-0 left-1/2 h-full w-px bg-current" />
        </span>
      ))}

      <div data-leave className="gutter relative flex h-full flex-col">
        {/* intro, upper-left (D2 ~19% down) */}
        <div data-intro data-reveal className="invisible mt-[19svh] space-y-1 overflow-hidden max-md:mt-auto">
          {["I'm Moses — a developer", "& designer building fast,", "clear digital products"].map((t) => (
            <Label key={t} as="p" className="!text-[0.8125rem] text-bone/85">
              {t}
            </Label>
          ))}
        </div>

        {/* headline block, lower-left (D2 ~45–77%) */}
        <div className="mt-auto mb-[13svh] max-md:mt-5 max-md:mb-[6.5rem]">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <Script className="text-[clamp(2.4rem,5.2vw,5rem)]">
              <span data-script data-reveal className="invisible inline-block pr-[0.1em]">
                the craft of
              </span>
            </Script>
            <div data-cta data-reveal className="invisible max-md:hidden">
              <Button href="#work">See the work</Button>
            </div>
          </div>
          {/* visible in the server HTML (no reveal): it's the page's largest paint, so it must not wait for JS */}
          <h1
            className="mt-1 font-serif text-display font-normal max-md:text-[clamp(3rem,13.5vw,4.5rem)]"
          >
            Building Things
            <br />
            People Use.
          </h1>
          <div data-cta data-reveal className="invisible mt-8 md:hidden">
            <Button href="#work" className="w-full justify-between">
              See the work
            </Button>
          </div>
        </div>

        {/* foot row (D2): index · scroll cue · place/time/status */}
        <div data-foot className="absolute inset-x-[var(--spacing-gutter)] bottom-7 flex items-end justify-between">
          <span data-reveal className="invisible">
            <IndexCounter current={1} total={10} />
          </span>
          <span data-reveal className="invisible absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 max-md:hidden">
            <span className="mono-label rounded-full border border-bone/60 px-4 py-2 text-bone">Scroll</span>
            {/* the point falling down the line — dao `scrollfall` */}
            <span className="relative h-10 w-px bg-bone/30">
              <span className="absolute top-0 left-1/2 size-[3px] -translate-x-1/2 rounded-full bg-bone animate-[scrollfall_2.1s_cubic-bezier(0.5,0.05,0.5,1)_infinite]" />
            </span>
          </span>
          <span data-reveal className="invisible flex flex-col items-end gap-1.5 text-right">
            <Label className="text-bone/70 max-md:hidden">
              {site.city} · <LocalTime timeZone={site.timeZone} />
            </Label>
            {site.available && <StatusDot />}
          </span>
        </div>
      </div>
    </section>
  );
}
