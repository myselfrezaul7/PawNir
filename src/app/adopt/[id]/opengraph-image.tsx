import { ImageResponse } from "next/og";
import { ANIMALS } from "@/data/animals";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pet = ANIMALS.find((a) => a.id === id);

  const name = pet?.name ?? "Adopt a Rescue";
  const subtitle = pet
    ? `${pet.breed} · ${pet.age} · ${pet.area}`
    : "Free dog & cat adoption across Bangladesh";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#faf9f6",
          color: "#111110",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              background: "#047857",
              color: "#ffffff",
              padding: "10px 22px",
              borderRadius: "999px",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            PawNir · Free Adoption
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "84px", fontWeight: 800, lineHeight: 1.05 }}>
            Meet {name}
          </div>
          <div style={{ fontSize: "34px", color: "#57534e" }}>{subtitle}</div>
        </div>
        <div style={{ fontSize: "26px", color: "#047857", fontWeight: 600 }}>
          pawnir.com/adopt
        </div>
      </div>
    ),
    { ...size },
  );
}
