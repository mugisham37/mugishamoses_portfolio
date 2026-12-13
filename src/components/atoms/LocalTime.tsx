"use client";
import { useEffect, useState } from "react";

/** Live local time in a fixed time zone ("14:02"). Rendered after mount to avoid hydration mismatch. */
export function LocalTime({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<string>();
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return (
    <time suppressHydrationWarning className="tabular-nums">
      {now ?? "--:--"}
    </time>
  );
}
