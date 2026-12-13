import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type PressableProps = {
  href?: string;
  children: ReactNode;
  className?: string;
  /** cursor state shown by <Cursor/> while hovered */
  cursor?: "link" | "view" | "drag" | "scroll";
} & Omit<ComponentPropsWithoutRef<"a">, "children" | "className" | "href">;

/** One element for every clickable thing: internal Link, external <a>, or <button>. */
export function Pressable({ href, children, className, cursor = "link", ...rest }: PressableProps) {
  const common = { ...rest, className, "data-cursor": cursor };
  if (href === undefined)
    return (
      <button type="button" {...(common as ComponentPropsWithoutRef<"button">)}>
        {children}
      </button>
    );
  // files (/cv.pdf) are plain links: no route prefetch
  if ((href.startsWith("/") && !/\.\w+$/.test(href)) || href.startsWith("#"))
    return (
      <Link href={href} {...common}>
        {children}
      </Link>
    );
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...common} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
      {children}
    </a>
  );
}
