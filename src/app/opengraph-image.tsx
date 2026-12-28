import { ImageResponse } from "next/og";

export const alt =
  "PawNir — Bangladesh's unified animal safety, rescue and veterinary care network";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const STATS = [
  { value: "145", label: "Verified Vets" },
  { value: "62", label: "Shelters & Fosters" },
  { value: "64", label: "Districts Covered" },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#09090b",
          backgroundImage:
            "linear-gradient(135deg, #09090b 0%, #111827 52%, #064e3b 100%)",
          padding: "64px 72px",
          color: "#faf9f6",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -140,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(245,158,11,0.32) 0%, rgba(245,158,11,0) 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -220,
            left: -120,
            width: 560,
            height: 560,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(16,185,129,0.3) 0%, rgba(16,185,129,0) 70%)",
            display: "flex",
          }}
        />

        {/* Brand row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 22,
                backgroundColor: "#faf9f6",
                color: "#09090b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 42,
                fontWeight: 800,
              }}
            >
              P
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 42,
                fontWeight: 800,
                letterSpacing: -1,
              }}
            >
              PawNir
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: 9999,
              border: "1px solid rgba(250,249,246,0.25)",
              backgroundColor: "rgba(255,255,255,0.08)",
              padding: "12px 24px",
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: 1.5,
              color: "#fde68a",
            }}
          >
            PAWNIR.COM
          </div>
        </div>

        {/* Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            maxWidth: 1020,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 70,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
            }}
          >
            One home for every paw in Bangladesh.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              lineHeight: 1.35,
              color: "#d4d4d8",
              maxWidth: 900,
            }}
          >
            Dog &amp; cat rescue, free adoptions, blood donors, live pet alerts,
            and verified veterinary care across all 64 districts.
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {STATS.map((stat) => (
            <div
              key={stat.label}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                borderRadius: 20,
                border: "1px solid rgba(250,249,246,0.16)",
                backgroundColor: "rgba(255,255,255,0.08)",
                padding: "18px 26px",
              }}
            >
              <div style={{ display: "flex", fontSize: 34, fontWeight: 800 }}>
                {stat.value}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 22,
                  fontWeight: 500,
                  color: "#d4d4d8",
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
