"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/atoms/Icon";
import { cn } from "@/lib/cn";
import { openSearch } from "./LibraryTopBar";

const TABS: { label: string; icon: IconName; href?: string }[] = [
  { label: "Home", icon: "home", href: "/library" },
  { label: "Search", icon: "search" },
  { label: "Tasks", icon: "list", href: "/library/do" },
  { label: "Browse", icon: "grid", href: "/library/browse" },
];

/** D21 mobile bar. */
export function BottomBar() {
  const path = usePathname();
  return (
    <nav aria-label="Library" className="fixed inset-x-3 bottom-3 z-50 rounded-lg border border-bone/15 bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden">
      <ul className="grid grid-cols-4">
        {TABS.map((t) => {
          const on = t.href && (t.href === "/library" ? path === t.href : path.startsWith(t.href));
          const inner = (
            <>
              <span aria-hidden className={cn("mb-0.5 size-1 rounded-full", on ? "bg-yellow" : "bg-transparent")} />
              <Icon name={t.icon} className="size-5" />
              <span className="mono-label text-[0.6rem]">{t.label}</span>
            </>
          );
          const cls = cn("flex h-16 flex-col items-center justify-center gap-1", on ? "text-bone" : "text-bone/60");
          return (
            <li key={t.label}>
              {t.href ? (
                <Link href={t.href} aria-current={on ? "page" : undefined} className={cls}>{inner}</Link>
              ) : (
                <button type="button" onClick={openSearch} className={cn(cls, "w-full")}>{inner}</button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
