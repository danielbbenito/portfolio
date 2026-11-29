import { ImageResponse } from "next/og";

// The preview image shown when the site's link is pasted into chat apps and social sites.
// Next.js renders this to a PNG at build time and adds the og:image tags itself.
export const alt = "Daniel B. Benito — Unity/C# developer portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0A0B0D",
          color: "#ECE8DF",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#8B909A" }}>
          UNITY / C# DEVELOPER · PORTFOLIO
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 112, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>
            DANIEL B. BENITO
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 36, color: "#8B909A" }}>
            Game prototypes, the tools behind them, and a full-stack site
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ width: 120, height: 14, background: "#E9B949" }} />
          <div style={{ width: 120, height: 14, background: "#3FD9B4" }} />
          <div style={{ width: 120, height: 14, background: "#8C7BFF" }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
