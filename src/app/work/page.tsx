import type { Metadata } from "next";
import { WorkIndex } from "@/components/sections/WorkIndex";

export const metadata: Metadata = {
  title: "All work",
  alternates: { canonical: "/work" },
  description: "Everything I've designed and built: web, mobile, design systems and open source.",
};

export default function WorkPage() {
  return <WorkIndex />;
}
