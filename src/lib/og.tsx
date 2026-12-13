import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
const ACCENT: Record<string, string> = { yellow: "#f2ff3d", pink: "#ff4fa3", cyan: "#3ec8ff", lilac: "#b88cff", orange: "#ff6a2b", ok: "#4ade80" };

/** Share card: dark field, the dust portrait on the right, title + kicker on the left.
    (satori can't read woff2, so it uses its built-in sans.) */
export async function ogCard({ kicker, title, sub, accent = "yellow" }: { kicker: string; title: string; sub: string; accent?: string }) {
  const portrait = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/portrait/source.png"))).toString("base64")}`;
  const c = ACCENT[accent] ?? ACCENT.yellow;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0b0b0c", color: "#edeae4", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain img */}
        <img src={portrait} alt="" width={630} height={630} style={{ position: "absolute", right: 0, top: 0, opacity: 0.9, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#0b0b0c 45%,rgba(11,11,12,0.2))" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, width: "100%", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, letterSpacing: 4, textTransform: "uppercase" }}>
            <div style={{ width: 48, height: 3, background: c }} />
            {kicker}
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 540 }}>
            <div style={{ fontSize: 96, lineHeight: 1, letterSpacing: -3 }}>{title}</div>
            <div style={{ fontSize: 30, marginTop: 24, color: "#8a8a8f", lineHeight: 1.3 }}>{sub}</div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
