import { Heading } from "@/components/atoms/Heading";
import { Reveal } from "@/components/effects/Reveal";
import { toolGroups } from "@/content/home";

const tools = toolGroups.flatMap((g) => g.tools);

/* D8 footer row: the full toolset as keycaps with names, lit cyan on hover. */
export function ToolsRow() {
  return (
    <Reveal className="gutter grid gap-8 border-t hairline py-[clamp(3rem,6vw,4.5rem)] md:grid-cols-[minmax(14rem,0.6fr)_2fr] md:items-center">
      <Heading sup={tools.length} data-split>Tools</Heading>
      <ul className="flex flex-wrap gap-3">
        {tools.map((t) => (
          <li key={t.name} data-reveal>
            <span className="flex h-14 items-center gap-3 rounded-md border border-bone/25 pr-4 pl-2 transition-[border-color,box-shadow,color] duration-300 hover:border-cyan hover:text-cyan hover:shadow-[0_0_22px_-6px_var(--color-cyan)]">
              <span className="flex size-10 items-center justify-center rounded-sm bg-surface-2 font-mono text-[1.05rem]">{t.key}</span>
              <span className="text-small">{t.name}</span>
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
