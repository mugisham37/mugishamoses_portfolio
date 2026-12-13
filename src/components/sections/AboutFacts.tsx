import { Label } from "@/components/atoms/Label";
import { Reveal } from "@/components/effects/Reveal";
import { CountUp } from "@/components/molecules/CountUp";
import { approach, capabilities, clients, numbers } from "@/content/about";
import { site } from "@/content/site";

/* D8 numbers row + four quiet columns divided by hairlines. */
export function AboutFacts() {
  const col = "border-b hairline py-5 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-0";
  return (
    <Reveal className="gutter">
      <dl className="grid grid-cols-2 border-y hairline lg:grid-cols-4">
        {numbers.map((n) => (
          <div key={n.label} data-reveal className={`flex flex-col-reverse ${col} odd:pr-4`}>
            <dt className="mono-label text-bone/80">{n.label}</dt>
            <dd className="font-serif text-[clamp(3rem,5.5vw,4.75rem)] leading-none">
              <CountUp value={n.value} suffix={n.suffix} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-2 gap-x-6 border-b hairline lg:grid-cols-4">
        {(
          [
            ["Capabilities", capabilities.map((c) => <span key={c}>{c}</span>)],
            ["Selected clients", clients.map((c) => <span key={c}>{c}</span>)],
            ["Approach", approach.map((c) => <span key={c}>{c}</span>)],
            [
              "Contact",
              [
                <a key="mail" href={`mailto:${site.email}`} data-cursor="link" className="hover:text-yellow">{site.email}</a>,
                ...site.socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" data-cursor="link" className="hover:text-yellow">
                    {s.label} ↗
                  </a>
                )),
              ],
            ],
          ] as const
        ).map(([title, items]) => (
          <div key={title} data-reveal className={col}>
            <Label>{title}</Label>
            <div className="mt-3 flex flex-col gap-1 text-small text-bone">{items}</div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
