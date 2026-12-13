import type { Metadata } from "next";
import { DoorTile } from "@/components/library/molecules/DoorTile";
import { Signed } from "@/components/library/organisms/Signed";
import { tasksWithThumbs } from "@/lib/library/home";

export const metadata: Metadata = { title: "Tasks" };

export default function TasksPage() {
  return (
    <Signed>
      {async (u) => {
        const tasks = await tasksWithThumbs(u);
        return (
          <section className="pb-24 pt-4">
            <p className="mono-label text-bone/60">{tasks.length} tasks</p>
            <h1 className="mt-3 font-serif text-[clamp(3rem,7vw,6rem)] leading-none">Pick a job.</h1>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
              {tasks.map((t, i) => <li key={t.slug}><DoorTile t={t} index={i} /></li>)}
            </ul>
          </section>
        );
      }}
    </Signed>
  );
}
