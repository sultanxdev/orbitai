import { ImageResponse } from "next/og";

export const alt = "OrbitAI — A smarter first response to every property enquiry";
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
          backgroundColor: "#F7F6F2",
          padding: "56px 64px",
          border: "14px solid #E5E3DB",
          fontFamily: "sans-serif",
          color: "#202310",
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                backgroundColor: "#202310",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                <circle cx="18" cy="18" r="10.2" stroke="#FFFFFF" strokeWidth="2.4" />
                <ellipse
                  cx="18"
                  cy="18"
                  rx="15.2"
                  ry="5.8"
                  transform="rotate(38 18 18)"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                />
              </svg>
            </div>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.03em" }}>
              OrbitAI
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 18px",
              borderRadius: 999,
              backgroundColor: "#FCE9DF",
              color: "#F45B2A",
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: "0.06em",
            }}
          >
            IN // REAL ESTATE VOICE AI
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 960 }}>
          <div
            style={{
              fontSize: 70,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
              color: "#202310",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>A smarter first response</span>
            <span>
              to every{" "}
              <span style={{ color: "#F45B2A" }}>property enquiry.</span>
            </span>
          </div>
          <div
            style={{
              fontSize: 24,
              color: "#73756D",
              lineHeight: 1.4,
            }}
          >
            Custom Hinglish AI calling agent for Meta Ads &amp; Google Ads real estate leads.
          </div>
        </div>

        {/* Bottom Metadata Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #E5E3DB",
            paddingTop: 22,
            fontSize: 18,
            color: "#73756D",
          }}
        >
          <span>30s Auto-Callback · Hot Lead Scoring · Digital Property Kit</span>
          <span style={{ color: "#202310", fontWeight: 600 }}>orbitai.sultanx.dev</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
