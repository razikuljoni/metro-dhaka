import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 80px",
          background: "#0A0D0F",
          color: "#EDEDE8",
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 220, height: 8, background: "#006747", borderRadius: 4 }} />
          <div style={{ fontSize: 22, letterSpacing: 6, color: "#00C2A8" }}>MRT LINE 6</div>
        </div>
        <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, marginTop: 32 }}>METRO DHAKA</div>
        <div style={{ fontSize: 34, color: "#8A949C", marginTop: 20 }}>
          Pick two stations. Ride the line. Pay the real fare.
        </div>
        <div style={{ display: "flex", gap: 32, marginTop: 48, fontSize: 24, color: "#EDEDE8" }}>
          <span>16 STATIONS</span>
          <span>৳20–100</span>
          <span>UTTARA NORTH → MOTIJHEEL</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
