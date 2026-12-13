import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function CollectionHead({ eyebrow, title, n, children }: { eyebrow?: string; title: string; n: number; children?: ReactNode }) {
  return (
    <header className="pt-4">
      {eyebrow && <p className="mono-label text-[0.7rem] text-bone/60">{eyebrow}</p>}
      <h1 className="mt-2 font-serif text-[clamp(3rem,7vw,6rem)] leading-none">{title}<sup className="ml-1 text-[0.4em] text-bone/80">{String(n).padStart(2, "0")}</sup></h1>
      {children}
    </header>
  );
}

export function Tabs({ tabs, active }: { tabs: { key: string; label: string; n?: number; href: string }[]; active: string }) {
  return (
    <nav aria-label="Filter" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 mono-label text-[0.78rem]">
      {tabs.map((t) => (
        <Link key={t.key} href={t.href} aria-current={active === t.key ? "page" : undefined}
          className={cn("border-b-2 pb-1", active === t.key ? "border-bone text-bone" : "border-transparent text-bone/55 hover:text-bone")}>
          {t.label}{t.n != null && <span className="ml-1.5">{t.n}</span>}
        </Link>
      ))}
    </nav>
  );
}
