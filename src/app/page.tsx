import type { Metadata } from "next";
import { FlagshipFoundation } from "@/components/home/FlagshipFoundation";

export const metadata: Metadata = {
  title: "PawNir — Bangladesh's Animal Safety, Rescue & Vet Care Network",
  description:
    "Uniting Kuttawaala and Catwaala under PawNir: 145 verified vet clinics across all 64 districts, dog & cat adoption, live rescue alerts, blood donors, and care guides.",
  alternates: {
    canonical: "https://pawnir.com",
  },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const params = await searchParams;
  return <FlagshipFoundation initialSource={params.from} />;
}
