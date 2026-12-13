import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: yellow script-ish "M" mark on void (satori: built-in font). */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0b0c", borderRadius: 14, color: "#f2ff3d", fontSize: 44, fontStyle: "italic", fontWeight: 700 }}>
        M
      </div>
    ),
    size,
  );
}
