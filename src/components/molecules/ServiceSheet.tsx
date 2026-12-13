"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { Button } from "@/components/atoms/Button";
import { IconButton } from "@/components/atoms/IconButton";
import { Label } from "@/components/atoms/Label";
import type { Service } from "@/content/home";

/* D9 · 02 — bottom sheet over the dimmed page. Native <dialog>: focus trap, Esc and
   inert background for free; slide-up via @starting-style (globals.css .sheet). */
export function ServiceSheet({ service, index, onClose }: { service: Service | null; index: number; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dlg.current!;
    if (service && !d.open) d.showModal();
    if (!service && d.open) d.close();
  }, [service]);

  return (
    <dialog
      ref={dlg}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()} // backdrop click
      aria-labelledby="sheet-title"
      style={{ "--accent": service?.accent } as CSSProperties}
      className="sheet fixed inset-x-0 top-auto bottom-0 mx-auto mb-0 w-[min(100%-1.5rem,64rem)] max-w-none rounded-t-xl border-t-2 border-[color:var(--accent)] bg-surface p-0 text-bone shadow-[0_-20px_60px_-30px_var(--accent)]"
    >
      {service && (
        <div className="relative grid gap-8 p-7 md:grid-cols-[1fr_1.6fr] md:p-10">
          <span aria-hidden className="absolute top-3 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-bone/25" />
          <IconButton icon="close" label="Close" size="sm" onClick={onClose} className="absolute top-5 right-5" />
          <div className="md:border-r md:hairline md:pr-8">
            <Label>Service {String(index + 1).padStart(2, "0")}</Label>
            <h3 id="sheet-title" className="mt-3 font-serif text-h2">{service.title}</h3>
            <p className="mt-3 max-w-[30ch] text-bone/70">{service.blurb}</p>
            <Label className="mt-8 block text-bone">{service.price}</Label>
          </div>
          <div className="flex flex-col justify-between gap-8">
            <dl className="grid grid-cols-3 gap-6 pr-10 text-small">
              {([["Scope", service.scope], ["Process", service.process], ["Timeline", [service.timeline]]] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="mono-label text-bone">{k}</dt>
                  {v.map((x) => <dd key={x} className="mt-1.5 text-bone/70">{x}</dd>)}
                </div>
              ))}
            </dl>
            <Button href={`/contact?service=${service.id}`} className="self-end">Start a project</Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
