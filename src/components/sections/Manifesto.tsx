"use client";
import Image from "next/image";
import { useRef } from "react";
import { Script } from "@/components/atoms/Script";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { useReveal } from "@/lib/useReveal";

/* D8 band: script + serif line between two clusters of tilted shots that drift on scroll. */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  useGSAP(
    () => {
      if (reducedMotion()) return;
      const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8 };
      gsap.fromTo("[data-drift='l']", { yPercent: 18, rotate: -3 }, { yPercent: -14, rotate: 2, ease: "none", scrollTrigger: st });
      gsap.fromTo("[data-drift='r']", { yPercent: -10, rotate: 3 }, { yPercent: 16, rotate: -2, ease: "none", scrollTrigger: st });
    },
    { scope: root },
  );
  return (
    <section ref={root} aria-label="What drives me" className="relative gutter grid items-center gap-8 py-[clamp(3rem,7vw,5rem)] md:grid-cols-[0.7fr_2.4fr_0.7fr]">
      <div data-drift="l" className="max-md:hidden">
        <Image src="/about/left.webp" alt="Laptop and a phone running an app" width={480} height={500} className="w-full [mask-image:radial-gradient(ellipse_at_center,#000_50%,transparent_72%)]" />
      </div>
      <p className="text-center">
        <span data-reveal className="block">
          <Script className="inline-block -rotate-3 text-[clamp(2.2rem,4.4vw,3.6rem)]">i&rsquo;m happiest when building</Script>
        </span>
        <span data-split className="mt-2 block font-serif text-[clamp(2.4rem,4.6vw,4.4rem)] leading-none text-balance">Interfaces that feel alive.</span>
      </p>
      <div data-drift="r" className="max-md:hidden">
        <Image src="/about/right.webp" alt="Glass ring render and wireframe sketches" width={430} height={516} className="w-full [mask-image:radial-gradient(ellipse_at_center,#000_50%,transparent_72%)]" />
      </div>
    </section>
  );
}
