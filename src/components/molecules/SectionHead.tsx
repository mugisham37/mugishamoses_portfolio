import type { ReactNode } from "react";
import { Heading } from "@/components/atoms/Heading";
import { Label } from "@/components/atoms/Label";
import { cn } from "@/lib/cn";

/** "Services⁰⁴ / WAYS TO WORK TOGETHER" + optional right slot (status, filters). */
export function SectionHead({
  title,
  sup,
  sub,
  aside,
  id,
  as = "h2",
  className,
}: {
  title: ReactNode;
  sup?: ReactNode;
  sub?: ReactNode;
  aside?: ReactNode;
  id?: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-5", className)}>
      <div>
        <Heading as={as} id={id} sup={sup} data-split>
          {title}
        </Heading>
        {sub && <Label className="mt-3 block text-bone/80">{sub}</Label>}
      </div>
      {aside}
    </div>
  );
}
