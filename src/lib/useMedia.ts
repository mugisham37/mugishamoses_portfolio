"use client";
import { useSyncExternalStore } from "react";

/** Live media-query match. `server` is what SSR renders before hydration. */
export function useMedia(query: string, server: boolean | null = null) {
  return useSyncExternalStore(
    (cb) => {
      const mq = matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches,
    () => server,
  );
}
