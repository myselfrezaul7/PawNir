import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { AdoptHubClient } from "@/components/adopt/AdoptHubClient";
import { ANIMALS } from "@/data/animals";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION =
  "Browse rescued Deshi dogs, puppies, cats, and kittens across Bangladesh. Zero adoption fees, responsible screening, printable agreement, and direct rescuer connections.";

export const metadata: Metadata = buildPageMetadata({
  title: "Adopt a Dog or Cat in Bangladesh — Free Rescue Adoption",
  ogTitle: "Adopt a Rescued Dog or Cat — 100% Free | PawNir",
  description: DESCRIPTION,
  path: "/adopt",
  keywords: [
    "adopt a dog Bangladesh",
    "adopt a cat Dhaka",
    "free pet adoption",
    "Deshi dog adoption",
    "rescue kittens Bangladesh",
  ],
});

export default function AdoptPage() {
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: "Adopt a Rescued Dog or Cat in Bangladesh",
    description: DESCRIPTION,
    path: "/adopt",
    items: ANIMALS.map((pet) => ({
      name: `${pet.name} — ${pet.breed} (${pet.area})`,
      url: `/adopt/${pet.id}`,
      description: pet.description,
    })),
  });

  return (
    <PageShell>
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Adoption Hub", path: "/adopt" }])} />
      <AdoptHubClient />
    </PageShell>
  );
}
