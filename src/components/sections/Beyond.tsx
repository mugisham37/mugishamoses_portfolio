"use client";
import Image from "next/image";
import { useRef } from "react";
import { Label } from "@/components/atoms/Label";
import { SectionHead } from "@/components/molecules/SectionHead";
import { beyond, beyondImages } from "@/content/home";
import { useReveal } from "@/lib/useReveal";

/* D5 · Beyond the Work: list on the left, photo mosaic on the right (grey, colour on hover). */
export function Beyond() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} aria-labelledby="beyond-title" className="gutter grid gap-10 border-t hairline py-[clamp(4rem,8vw,6rem)] lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <SectionHead id="beyond-title" title="Beyond the Work" sup={String(beyond.length).padStart(2, "0")} sub="Community · Teaching · Open source" />
        <ul className="mt-8">
          {beyond.map((b) => (
            <li key={b.title} data-reveal className="border-b hairline py-4 last:border-0">
              <h3 className="font-serif text-h3">{b.title}</h3>
              <p className="mt-1 max-w-[34ch] text-small text-bone/65">{b.body}</p>
              <Label className="mt-2 block text-bone">{b.meta}</Label>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid grid-rows-[clamp(8rem,14vw,12rem)_clamp(6.5rem,10vw,9rem)] grid-cols-6 gap-3">
        {beyondImages.map((img, i) => (
          <figure key={img.src} data-reveal className={`group relative overflow-hidden rounded-md border border-line ${img.cls}`}>
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 30vw, 60vw"
              className={`object-cover transition-[filter,scale] duration-700 ease-out group-hover:scale-[1.04] ${i === 1 ? "" : "grayscale group-hover:grayscale-0"}`}
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
