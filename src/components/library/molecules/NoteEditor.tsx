"use client";
import { useEffect, useRef, useState } from "react";
import { saveNote } from "@/app/library/actions";

/** D17-08 — autosaves 800 ms after typing stops, and on blur. */
export function NoteEditor({ itemId, initial, label = "My notes" }: { itemId: number; initial: string | null; label?: string }) {
  const [text, setText] = useState(initial ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const last = useRef(initial ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = async (v: string) => {
    if (v === last.current) return;
    setStatus("saving");
    try {
      await saveNote(itemId, v);
      last.current = v;
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div>
      <label htmlFor={`note-${itemId}`} className="sr-only">{label}</label>
      <textarea
        id={`note-${itemId}`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => flush(e.target.value), 800);
        }}
        onBlur={() => flush(text)}
        rows={4}
        placeholder="What you used it for, settings that worked, gotchas…"
        className="w-full resize-y rounded-sm border border-transparent bg-transparent p-0 text-bone/90 placeholder:text-bone/35 focus:border-bone/20 focus:p-2 focus:outline-none"
      />
      <p className="mt-2 text-right mono-label text-[0.65rem] text-bone/55" aria-live="polite">
        {{ idle: "", saving: "Saving…", saved: "Saved", error: "Couldn't save — retrying on blur" }[status]}
      </p>
    </div>
  );
}
