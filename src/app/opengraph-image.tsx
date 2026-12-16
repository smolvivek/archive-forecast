import { ImageResponse } from "next/og";

export const alt = "ARCHIVE // ORACLE: what to wear next, and why we think so";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link-preview card: the red hero, no photo.
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#C83E2B", color: "#F6F5F0", padding: 64 }}>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, textTransform: "uppercase" }}>ARCHIVE // ORACLE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 190, lineHeight: 0.9, fontStyle: "italic", fontFamily: "serif" }}>Archive //</div>
          <div style={{ display: "flex", fontSize: 190, lineHeight: 0.9, fontStyle: "italic", fontFamily: "serif" }}>Oracle</div>
        </div>
        <div style={{ display: "flex", fontSize: 34 }}>What everyone will wear next, and why we think so.</div>
      </div>
    ),
    size,
  );
}
