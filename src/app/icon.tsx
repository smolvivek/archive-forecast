import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#C83E2B", color: "#F6F5F0", fontSize: 44, fontStyle: "italic", fontFamily: "serif" }}>A</div>
    ),
    size,
  );
}
