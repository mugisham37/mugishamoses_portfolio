"use client";
import { Icon } from "@/components/atoms/Icon";
import { Roll } from "@/components/atoms/Roll";

export function BackToTop() {
  return (
    <button
      type="button"
      data-cursor="link"
      onClick={() =>
        scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
      }
      className="group inline-flex items-center gap-2 mono-label text-bone/80 hover:text-bone"
    >
      <Roll>Back to top</Roll>
      <Roll>
        <Icon name="arrow-up" className="size-3.5" />
      </Roll>
    </button>
  );
}
