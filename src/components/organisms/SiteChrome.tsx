"use client";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { Header } from "./Header";
import { MenuOverlay } from "./MenuOverlay";

/** Header + menu share one open state; the menu closes itself on navigation. */
export function SiteChrome() {
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState(usePathname());
  const pathname = usePathname();
  if (pathname !== path) {
    setPath(pathname);
    setOpen(false);
  }
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <Header menuOpen={open} onMenu={() => setOpen((o) => !o)} />
      <MenuOverlay open={open} onClose={close} />
    </>
  );
}
