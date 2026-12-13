import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { Cursor } from "@/components/effects/Cursor";
import { Footer } from "@/components/organisms/Footer";
import { SiteChrome } from "@/components/organisms/SiteChrome";
import { site } from "@/content/site";
import "./globals.css";

/* Self-hosted Google fonts (SIL OFL), the same files the reference sites load. */
const instrument = localFont({
  src: "./fonts/InstrumentSerif-Regular.woff2",
  weight: "400",
  variable: "--font-instrument",
  display: "swap",
});
const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  weight: "300 700",
  variable: "--font-inter",
  display: "swap",
});
const dmMono = localFont({
  src: "./fonts/DMMono-400.woff2",
  weight: "400",
  variable: "--font-dmmono",
  display: "swap",
});
// accent words — matches the brush script approved in D2 ("the craft of")
const hand = localFont({ src: "./fonts/MrDafoe-Regular.woff2", variable: "--font-hand-face", display: "swap" });
// wordmark — matches the thin, fast signature approved in D1
const signature = localFont({
  src: "./fonts/HerrVonMuellerhoff-Regular.woff2",
  variable: "--font-signature-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "/" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0b0b0c", colorScheme: "dark", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      className={`${instrument.variable} ${inter.variable} ${dmMono.variable} ${hand.variable} ${signature.variable} antialiased`}
    >
      <body className="min-h-dvh">
        <noscript>
          <style>{"[data-reveal]{visibility:visible!important}"}</style>
        </noscript>
        <a
          href="#main"
          className="fixed top-3 left-3 z-[200] -translate-y-20 rounded-full bg-bone px-4 py-2 mono-label text-void focus:translate-y-0"
        >
          Skip to content
        </a>
        {/* usePathname inside: must sit in a boundary for dynamic routes (cache components) */}
        <Suspense fallback={null}>
          <SiteChrome />
        </Suspense>
        <main id="main">{children}</main>
        <Footer />
        <Cursor />
      </body>
    </html>
  );
}
