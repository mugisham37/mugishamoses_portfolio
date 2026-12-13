"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type State = "default" | "link" | "view" | "drag" | "scroll";

/* Sizes from D1 panel 07. The ring sits exactly on the pointer (dao `placeLens`);
   only width/height/offsets animate so shapes morph instead of swapping (dao #ring). */
const SHAPE: Record<State, { w: number; h: number; label?: string }> = {
  default: { w: 22, h: 22 },
  link: { w: 8, h: 8 },
  view: { w: 84, h: 84, label: "View" },
  drag: { w: 84, h: 84, label: "Drag" },
  scroll: { w: 76, h: 30, label: "Scroll" },
};

export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [state, setState] = useState<State>("default");
  const [label, setLabel] = useState<string>();
  const [visible, setVisible] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const sync = () => {
      setOn(mq.matches);
      document.documentElement.classList.toggle("has-cursor", mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    let raf = 0;
    let x = -100;
    let y = -100;
    const paint = () => {
      raf = 0;
      if (el.current) el.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      setVisible(true);
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      setState((t?.dataset.cursor as State) ?? "default");
      setLabel(t?.dataset.cursorLabel);
    };
    const leave = () => setVisible(false);
    const press = () => setDown(true);
    const release = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
    };
  }, [on]);

  if (!on) return null;
  const s = SHAPE[state];
  const text = label ?? s.label;

  return (
    <div
      ref={el}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[100] will-change-transform"
      style={{ transform: "translate3d(-100px,-100px,0)" }}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full text-bone",
          "drop-shadow-[0_0_1.6px_rgba(0,0,0,0.55)]", // from: dao, survives the few light surfaces
          "transition-[width,height,margin,opacity,scale,background-color,border-color] duration-[520ms] ease-morph",
          state === "default" ? "border-transparent" : "border-[1.5px] border-bone",
          state === "link" && "bg-bone",
          state === "view" && "bg-void/20 backdrop-blur-[2px]",
          visible ? "opacity-100" : "opacity-0",
          down && "scale-[0.85]",
        )}
        style={{ width: s.w, height: s.h, marginLeft: -s.w / 2, marginTop: -s.h / 2 }}
      >
        {state === "default" && (
          <span className="relative size-[22px]">
            <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-bone" />
            <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-bone" />
          </span>
        )}
        {text && state !== "default" && state !== "link" && (
          <span className="mono-label whitespace-nowrap !text-[0.6875rem] text-bone">{text}</span>
        )}
      </div>
    </div>
  );
}
