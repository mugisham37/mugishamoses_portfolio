"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Icon } from "@/components/atoms/Icon";
import { retryImage, uploadImage } from "@/app/library/actions";

/** Owner-only, over the detail hero: Replace image (≤2 MB png/jpg/webp) · Retry fetch. */
export function ImageControls({ itemId }: { itemId: number }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const btn = "inline-flex h-8 items-center gap-1.5 rounded-full bg-void/80 px-3 mono-label text-[0.6rem] text-bone backdrop-blur hover:bg-void disabled:opacity-50";
  return (
    <div className="absolute bottom-3 right-3 z-10 flex flex-wrap items-center justify-end gap-2">
      {msg && <span role="status" className="rounded-full bg-void/80 px-3 py-1 text-xs text-bone">{msg}</span>}
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="Replace image"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const fd = new FormData();
          fd.set("file", f);
          start(async () => {
            const r = await uploadImage(itemId, fd);
            setMsg("error" in r ? (r.error ?? "Failed") : "Replaced");
            e.target.value = "";
            router.refresh();
          });
        }} />
      <button type="button" disabled={pending} onClick={() => input.current?.click()} className={btn}><Icon name="pencil" className="size-3" /> Replace image</button>
      <button type="button" disabled={pending} className={btn}
        onClick={() => start(async () => { setMsg("Fetching…"); const r = await retryImage(itemId); setMsg(r.ok ? "Updated" : "No image found — cover kept"); router.refresh(); })}>
        <Icon name="restore" className={pending ? "size-3 animate-spin" : "size-3"} /> Retry fetch
      </button>
    </div>
  );
}
