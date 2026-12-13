import type { Metadata } from "next";
import { NotFoundScene } from "@/components/sections/NotFoundScene";

export const metadata: Metadata = { title: "Lost in the noise", robots: { index: false } };

export default function NotFound() {
  return <NotFoundScene />;
}
