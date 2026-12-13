import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactAside } from "@/components/sections/ContactAside";
import { ContactForm } from "@/components/sections/ContactForm";
import { site } from "@/content/site";
import { ServicePreset } from "./ServicePreset";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  description: `Start a project with ${site.name}: web, mobile, design or consulting.`,
};

/* D9 · 04 — contact: glass form card left, portrait + direct lines right,
   a faint "Let's talk ·" band underneath. */
export default function ContactPage() {
  return (
    <div className="relative overflow-hidden">
      <section className="gutter grid gap-8 pt-28 pb-10 md:pt-32 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="glass rounded-xl border border-line p-[clamp(1.25rem,3.5vw,2.5rem)]">
          <Suspense fallback={<ContactForm service={null} />}>
            <ServicePreset />
          </Suspense>
        </div>
        <ContactAside />
      </section>
      <p aria-hidden className="flex w-max animate-[marquee_40s_linear_infinite] gap-[0.4em] pb-4 font-serif text-[clamp(4rem,10vw,9rem)] leading-none whitespace-nowrap text-bone/[.06] select-none">
        {/* decorative: drawn as pseudo-content so it isn't read or contrast-checked as text */}
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} data-t="Let’s talk ·" className="before:content-[attr(data-t)]" />
        ))}
      </p>
    </div>
  );
}
