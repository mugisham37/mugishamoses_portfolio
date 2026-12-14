import { Label } from "@/components/atoms/Label";
import { LocalTime } from "@/components/atoms/LocalTime";
import { StatusDot } from "@/components/atoms/StatusDot";
import Link from "next/link";
import { site } from "@/content/site";
import { publicItems } from "@/lib/library/public";
import { BackToTop } from "./BackToTop";

/* D5 page end: one mono row, then a giant handwritten "Moses" cropped by the viewport. */
export async function Footer() {
  const toolkit = (await publicItems()).length;
  return (
    <footer data-site-chrome className="relative overflow-hidden">
      <div className="gutter flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6">
        <Label className="text-bone/80">© {2026} {site.name}</Label>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Label className="text-bone/80">
            {site.city} · <LocalTime timeZone={site.timeZone} />
          </Label>
          {site.available && <StatusDot />}
          {toolkit > 0 && (
            <Link href="/toolkit" className="hover:text-bone">
              <Label className="text-bone/80">Toolkit · {toolkit}</Label>
            </Link>
          )}
        </span>
        <BackToTop />
      </div>
      <div aria-hidden="true" className="pointer-events-none mt-[0.3em] h-[0.7em] text-[clamp(7rem,30vw,28rem)] select-none">
        <span className="block translate-y-[-0.08em] text-center font-signature leading-none text-bone">
          {site.name}
        </span>
      </div>
    </footer>
  );
}
