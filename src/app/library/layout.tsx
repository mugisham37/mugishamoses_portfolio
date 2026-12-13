import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "The Library", template: "%s — Library" },
  robots: { index: false, follow: false, nocache: true },
};

export default function LibraryLayout({ children }: LayoutProps<"/library">) {
  return children;
}
