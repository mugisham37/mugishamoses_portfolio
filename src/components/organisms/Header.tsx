"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/atoms/Icon";
import { Roll } from "@/components/atoms/Roll";
import { Signature } from "@/components/atoms/Signature";
import { cn } from "@/lib/cn";

/* D2 header: MENU ≡ · handwritten Moses · CONTACT ↗, plus the scroll progress line
   along the top-left (accent colour, per page via --accent). */
const TICKS = 10;

export function Header({ menuOpen, onMenu }: { menuOpen: boolean; onMenu: () => void }) {
  const bar = useRef<HTMLSpanElement>(null);
  const ticks = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const paint = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, scrollY / max) : 0;
      bar.current?.style.setProperty("scale", `${p} 1`);
      const on = Math.round(p * (TICKS - 1));
      ticks.current?.querySelectorAll("span").forEach((t, i) => t.toggleAttribute("data-on", i === on));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header data-site-chrome className="pointer-events-none fixed inset-x-0 top-0 z-[60]">
      {/* a soft top shade so the marks read over any art — from: dao hero gradient (.34 → 0) */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-void/80 via-void/35 to-transparent transition-opacity duration-500 max-md:h-28 max-md:from-void max-md:via-void max-md:via-60%",
          menuOpen && "opacity-0",
        )}
      />
      <div className="gutter relative">
        {/* progress track */}
        <span className="absolute top-5 left-[var(--spacing-gutter)] h-px w-[min(42vw,640px)] bg-bone/15 max-md:hidden">
          <span
            ref={bar}
            className="absolute inset-0 origin-left bg-[color:var(--accent)] [scale:0_1]"
          />
        </span>

        {/* phone: right-edge tick rail showing page position (D10 · dao phone) */}
        <div ref={ticks} aria-hidden className="fixed top-1/2 right-2 flex -translate-y-1/2 flex-col items-end gap-2.5 md:hidden">
          {Array.from({ length: TICKS }, (_, i) => (
            <span key={i} className="h-px w-2 bg-bone/35 transition-[width,background-color] duration-300 data-[on]:w-4 data-[on]:bg-[color:var(--accent)]" />
          ))}
        </div>

        <nav aria-label="Primary" className="grid h-24 grid-cols-[1fr_auto_1fr] items-center">
          <button
            type="button"
            onClick={onMenu}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            data-cursor="link"
            className="group pointer-events-auto inline-flex items-center gap-3 justify-self-start py-3 mono-label !text-[0.875rem] text-bone"
          >
            <Roll>{menuOpen ? "Close" : "Menu"}</Roll>
            <Icon name={menuOpen ? "close" : "menu"} className="size-4" />
          </button>

          <Link
            href="/"
            data-cursor="link"
            aria-label="Moses — home"
            className="pointer-events-auto px-4 transition-opacity duration-300 hover:opacity-70"
          >
            <Signature className="text-[3.4rem] text-bone max-md:text-[2.75rem]" />
          </Link>

          <Link
            href="/contact"
            data-cursor="link"
            aria-label="Contact"
            className="group pointer-events-auto inline-flex items-center gap-2.5 justify-self-end py-3 mono-label !text-[0.875rem] text-bone max-sm:size-11 max-sm:justify-center max-sm:rounded-full max-sm:border max-sm:border-bone/40 max-sm:py-0"
          >
            <span className="max-sm:sr-only">
              <Roll>Contact</Roll>
            </span>
            <Roll axis="xy">
              <Icon name="arrow-up-right" className="size-4" />
            </Roll>
          </Link>
        </nav>
      </div>
    </header>
  );
}
