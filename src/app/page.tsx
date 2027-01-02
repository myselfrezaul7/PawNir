import type { Metadata } from "next";
import { FlagshipFoundation } from "@/components/home/FlagshipFoundation";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "PawNir — Bangladesh's Animal Safety, Rescue & Vet Care Network",
  description:
    "Uniting Kuttawaala and Catwaala under PawNir: 145 verified vet clinics across all 64 districts, dog & cat adoption, live rescue alerts, blood donors, and care guides.",
  path: "/",
  keywords: [
    "PawNir",
    "veterinary clinics Bangladesh",
    "64 districts vets",
    "DLS 16358",
    "adopt dog cat Bangladesh",
    "Kuttawaala",
    "Catwaala",
    "বাংলাদেশ ভেট ক্লিনিক",
  ],
});

export default function HomePage() {
  return <FlagshipFoundation />;
}
