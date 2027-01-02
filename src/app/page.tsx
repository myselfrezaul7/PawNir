import type { Metadata } from "next";
import { FlagshipFoundation, type HomePageStats } from "@/components/home/FlagshipFoundation";
import { ANIMALS, HAPPY_TAILS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { FOSTER_STATS } from "@/data/fosters";
import { CARE_RESOURCES } from "@/data/resources";
import { VET_STATS } from "@/data/vets";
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
  const stats: HomePageStats = {
    totalClinics: VET_STATS.totalClinics,
    emergencyCenters: VET_STATS.emergencyCenters,
    bookableClinics: VET_STATS.bookableClinics,
    districtsCovered: VET_STATS.districtsCovered,
    fosterTotal: FOSTER_STATS.total,
    sheltersCount: FOSTER_STATS.sheltersCount,
    animalsTotal: ANIMALS.length,
    dogCount: ANIMALS.filter((a) => a.species === "dog").length,
    catCount: ANIMALS.filter((a) => a.species === "cat").length,
    bloodDonorsCount: BLOOD_DONORS.length,
    careResourcesCount: CARE_RESOURCES.length,
  };

  const featuredRescues = {
    all: ANIMALS.slice(0, 4),
    dog: ANIMALS.filter((a) => a.species === "dog").slice(0, 4),
    cat: ANIMALS.filter((a) => a.species === "cat").slice(0, 4),
  };

  return (
    <FlagshipFoundation
      stats={stats}
      featuredRescues={featuredRescues}
      happyTails={HAPPY_TAILS}
    />
  );
}
