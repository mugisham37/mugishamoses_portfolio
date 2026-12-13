import type { ReactNode } from "react";

/** The D28 frame: corner crosses, scene behind, footer mono line. */
export function GateFrame({ scene, footL, footR, children }: { scene?: ReactNode; footL: string; footR?: string; children: ReactNode }) {
  return (
    <section className="relative isolate flex min-h-svh flex-col items-center justify-center gutter pt-28 pb-24 text-center">
      <span aria-hidden className="absolute left-[var(--spacing-gutter)] top-28 text-2xl font-light text-bone/50">+</span>
      <span aria-hidden className="absolute right-[var(--spacing-gutter)] top-28 text-2xl font-light text-bone/50">+</span>
      {scene}
      {children}
      <p className="absolute inset-x-0 bottom-8 flex justify-between gutter mono-label text-bone/50">
        <span>{footL}</span>
        {footR && <span>{footR}</span>}
      </p>
    </section>
  );
}
