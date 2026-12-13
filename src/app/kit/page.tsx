import type { Metadata } from "next";
import { Button } from "@/components/atoms/Button";
import { Hairline } from "@/components/atoms/Hairline";
import { Heading } from "@/components/atoms/Heading";
import { IconButton } from "@/components/atoms/IconButton";
import { IndexCounter } from "@/components/atoms/IndexCounter";
import { Label } from "@/components/atoms/Label";
import { Script } from "@/components/atoms/Script";
import { Signature } from "@/components/atoms/Signature";
import { StatusDot } from "@/components/atoms/StatusDot";
import { Tag } from "@/components/atoms/Tag";
import { CategoryChip, CategoryDot, FreshDot, Kbd, PricingPill, Stars, StatusPill, WarningStrip } from "@/components/library/atoms/Badges";
import { Cover } from "@/components/library/atoms/Cover";
import { Skeleton } from "@/components/library/atoms/Skeleton";
import { GROUPS } from "@/content/library/groups";

export const metadata: Metadata = { title: "Kit", robots: { index: false } };

const COLOURS = [
  ["void", "#0B0B0C"], ["surface", "#141416"], ["surface-2", "#1C1C1F"], ["line", "#2A2A2E"], ["bone", "#EDEAE4"], ["mute", "#8A8A8F"],
  ["yellow", "#F2FF3D"], ["pink", "#FF4FA3"], ["cyan", "#3EC8FF"], ["lilac", "#B88CFF"], ["orange", "#FF6A2B"], ["ok", "#4ADE80"],
] as const;

function Panel({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line p-8">
      <Label className="mb-8 block">{n} — {title}</Label>
      {children}
    </section>
  );
}

/** Living version of D1: every atom in every state. Not indexed. */
export default function Kit() {
  return (
    <div className="gutter space-y-6 pt-36 pb-24">
      <div className="flex items-end justify-between">
        <Heading as="h1" size="h1" sup="01">Design kit</Heading>
        <Label>Moses — design system · live</Label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Panel n="01" title="Wordmark & identity">
          <div className="flex flex-wrap items-center gap-12">
            <Signature className="text-[8rem] text-bone" />
            <Signature className="text-[4rem] text-yellow" />
          </div>
          <Label className="mt-6 block tracking-[0.3em]">Developer · Designer · Builder</Label>
        </Panel>
        <Panel n="02" title="Colour">
          <div className="grid grid-cols-3 gap-3">
            {COLOURS.map(([name, hex]) => (
              <div key={name}>
                <div className="h-12 rounded-full border border-line" style={{ background: hex, boxShadow: `0 0 24px -8px ${hex}` }} />
                <Label className="mt-2 block text-bone/80">{name}<br />{hex}</Label>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel n="03" title="Typography">
        <Script className="block text-[clamp(2rem,4vw,3.5rem)]">the craft of</Script>
        <Heading as="p" size="display">Building things people use</Heading>
        <div className="mt-8 flex flex-wrap items-baseline gap-12">
          <Heading as="p" size="h1" sup="14">Work</Heading>
          <Heading as="p" size="h2" sup="2026">Arc</Heading>
          <Heading as="p" size="h3">Heading three</Heading>
        </div>
        <p className="mt-6 max-w-xl text-mute">I design and build fast, clear digital products — from first sketch to shipped code.</p>
        <p className="mt-2 text-small text-mute">Small text — captions and meta.</p>
        <div className="mt-6 flex flex-wrap gap-6">
          {["Selected work", "01 / 14", "2026", "Contact ↗", "Menu ≡"].map((t) => <Label key={t} className="text-bone/80">{t}</Label>)}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel n="04" title="Buttons & tags">
          <div className="flex flex-wrap items-center gap-4">
            <Button href="/kit">See the work</Button>
            <Button variant="outline" arrow="arrow-up-right" arrowStyle="inline" href="/kit">Let&apos;s talk</Button>
            <Button variant="accent" href="/kit">Read about me</Button>
            <Button variant="outline" arrow="arrow-down" arrowStyle="inline" size="sm">Download CV</Button>
            <IconButton label="Open" href="/kit" />
            <IconButton label="Next" icon="arrow-right" size="sm" />
            <IconButton label="Selected" filled />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Tag as="button" selected>All</Tag>
            {["Web", "Mobile", "Design", "Open source"].map((t) => <Tag as="button" key={t}>{t}</Tag>)}
            <Tag tone="var(--color-cyan)">Web · Next.js</Tag>
            <Tag tone="var(--color-orange)">Web · Shopify</Tag>
          </div>
          <div className="mt-8"><StatusDot /></div>
        </Panel>

        <Panel n="07" title="Cursor states (hover the zones)">
          <div className="grid grid-cols-2 gap-3">
            {(["default", "link", "view", "drag", "scroll"] as const).map((c) => (
              <div key={c} data-cursor={c === "default" ? undefined : c} className="flex h-28 items-center justify-center rounded-md border border-dashed border-line">
                <Label>{c}</Label>
              </div>
            ))}
            <div className="flex h-28 items-center justify-center rounded-md bg-surface"><IndexCounter current={3} total={14} /></div>
          </div>
        </Panel>
      </div>

      <Hairline />
      <Label>Surfaces</Label>
      <div className="relative h-40 overflow-hidden rounded-lg bg-[radial-gradient(circle_at_30%_50%,var(--color-cyan),transparent_45%),radial-gradient(circle_at_70%_50%,var(--color-pink),transparent_45%)]">
        <div className="glass absolute inset-x-8 bottom-8 flex h-16 items-center rounded-md px-6"><Label className="text-bone">Glass panel — dao values</Label></div>
      </div>

      <Hairline />
      <Label>Library — D12 (demo values, no library data)</Label>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel n="L1" title="Category accents">
          <ul className="space-y-2.5">
            {GROUPS.map((g) => (
              <li key={g.key} className="flex items-center gap-3"><CategoryDot group={g.key} /><span className="flex-1">{g.label}</span><CategoryChip group={g.key} /></li>
            ))}
          </ul>
        </Panel>
        <Panel n="L2" title="Badges & signals">
          <div className="flex flex-wrap gap-2">
            {["free", "free_open_source", "freemium", "paid", "pay_per_use"].map((p) => <PricingPill key={p} pricing={p} />)}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">{["active", "beta", "waitlist", "research"].map((x) => <StatusPill key={x} status={x} />)}</div>
          <div className="mt-4 flex flex-wrap items-center gap-4"><Stars n={16100} /><FreshDot verified="2026-12-11" state="fresh" withLabel /><FreshDot verified="2026-07-13" state="aging" withLabel /><FreshDot verified={null} state="stale" withLabel /></div>
          <div className="mt-4"><WarningStrip>Testimonials may be simulated.</WarningStrip></div>
          <div className="mt-4 flex gap-2"><Kbd>⌘K</Kbd><Kbd>ESC</Kbd><Kbd>↵</Kbd><Kbd>↑↓</Kbd></div>
        </Panel>
        <Panel n="L6" title="Generated covers">
          <div className="grid grid-cols-3 gap-3">
            {[["Strix", "yellow"], ["Marionette", "orange"], ["Pollo AI", "lilac"], ["GSAP plugins", "cyan"], ["Brand kit", "pink"], ["Remotive", "ok"]].map(([t, a]) => (
              <Cover key={t} title={t} accent={a} size="sm" className="aspect-[8/5] rounded-xs" />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <Cover title="This Is Marketing" author="Seth Godin" book accent="bone" size="sm" className="aspect-[2/3] rounded-xs" />
            <Skeleton className="aspect-[2/3]" />
          </div>
        </Panel>
      </div>
    </div>
  );
}
