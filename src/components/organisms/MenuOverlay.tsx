"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/atoms/Button";
import type { IconName } from "@/components/atoms/Icon";
import { IconButton } from "@/components/atoms/IconButton";
import { Label } from "@/components/atoms/Label";
import { LocalTime } from "@/components/atoms/LocalTime";
import { StatusDot } from "@/components/atoms/StatusDot";
import { site } from "@/content/site";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";

/* D9 · 01 — full-screen menu: huge serif links with counts, hovered link keeps
   full bone + yellow lead line, the rest step back to grey. Curtain wipes down
   (rowan in-out ease), links rise out of a mask with a stagger. */
const SOCIAL_ICON: Record<string, IconName> = { GitHub: "github", LinkedIn: "linkedin", X: "x", Instagram: "instagram" };

export function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline>(null);
  const opener = useRef<Element | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .set(root.current, { visibility: "visible" })
        .fromTo(
          root.current,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power4.inOut" },
        )
        .fromTo(q("[data-line]"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.06 }, 0.35)
        .fromTo(q("[data-fade]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 }, 0.6);
    },
    { scope: root },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (reducedMotion()) t.timeScale(100);
    document.documentElement.classList.toggle("menu-open", open);
    if (open) {
      opener.current = document.activeElement;
      t.timeScale(reducedMotion() ? 100 : 1).play();
      root.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
      addEventListener("keydown", onKey);
      return () => removeEventListener("keydown", onKey);
    }
    t.timeScale(reducedMotion() ? 100 : 1.6).reverse();
    (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
  }, [open, onClose]);

  return (
    <div
      ref={root}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      className="invisible fixed inset-0 z-50 flex flex-col bg-void/[.97] backdrop-blur-xl"
    >
      <div className="gutter flex flex-1 flex-col pt-32 pb-8 md:pt-36">
        <div className="flex items-start justify-between gap-12">
          <nav aria-label="Menu" className="group/nav">
            <ul>
              {site.nav.map((item) => (
                <li key={item.href} className="[clip-path:inset(-50%_-20%_0_-20%)]">
                  <Link
                    href={item.href}
                    onClick={onClose}
                    data-cursor="link"
                    data-line
                    className="peer group/link relative flex items-center font-serif text-[clamp(3.5rem,6vw+3.5vh,7.5rem)] leading-[0.98] tracking-[-0.02em] text-bone transition-[color,translate] duration-500 ease-out group-hover/nav:text-mute hover:!text-bone focus-visible:!text-bone"
                  >
                    {/* yellow lead line, grows in on hover (D9 · 01) */}
                    <span
                      aria-hidden="true"
                      className="mr-0 h-[2px] w-0 bg-yellow transition-[width,margin] duration-500 ease-out group-hover/link:mr-[0.25em] group-hover/link:w-[0.6em] group-focus-visible/link:mr-[0.25em] group-focus-visible/link:w-[0.6em]"
                    />
                    {item.label}
                    {"count" in item && (
                      <sup className="relative top-[0.1em] ml-[0.06em] self-start text-[0.32em] tracking-normal">
                        {String(item.count).padStart(2, "0")}
                      </sup>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul data-fade className="hidden space-y-2 pt-4 text-right md:block">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                  className="text-small text-bone/70 transition-colors hover:text-bone"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* phone: socials + main action (D10 · 04) */}
        <div data-fade className="mt-auto space-y-6 pt-10 md:hidden">
          <ul className="flex gap-3">
            {site.socials.map((s) => (
              <li key={s.label}>
                <IconButton href={s.href} icon={SOCIAL_ICON[s.label] ?? "arrow-up-right"} label={s.label} />
              </li>
            ))}
          </ul>
          <Button href="/contact" onClick={onClose} className="w-full justify-between">
            Let&apos;s talk
          </Button>
        </div>

        <div data-fade className="mt-6 flex flex-wrap items-center md:mt-auto justify-between gap-x-8 gap-y-3 border-t border-line pt-6">
          <a href={`mailto:${site.email}`} data-cursor="link" className="mono-label text-bone hover:text-yellow">
            {site.email}
          </a>
          <Label className="text-bone/70">
            {site.city} · <LocalTime timeZone={site.timeZone} />
          </Label>
          {site.available && <StatusDot />}
        </div>
      </div>
    </div>
  );
}
