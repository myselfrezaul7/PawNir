import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { DonorsClient } from "@/components/donors/DonorsClient";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

const DESCRIPTION =
  "Bangladesh's privacy-first canine (DEA 1.1) and feline (A/B/AB) blood donor registry with compatibility matching and consent-mediated requests.";

export const metadata: Metadata = buildPageMetadata({
  title: "Blood Donor Registry",
  ogTitle: "Dog & Cat Blood Donor Registry | PawNir",
  description: DESCRIPTION,
  path: "/donors",
  keywords: [
    "pet blood donor Bangladesh",
    "dog blood donor DEA 1.1",
    "cat blood type A B AB",
    "emergency pet transfusion",
    "canine blood donor Dhaka",
  ],
});

export default function DonorsPage() {
  return (
    <PageShell>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: "PawNir Pet Blood Donor Registry — Bangladesh",
          description: DESCRIPTION,
          path: "/donors",
        })}
      />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Blood Donors", path: "/donors" }])} />
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">
          Emergency Life-Saving Network
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Blood Donor Registry
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Match compatible canine (DEA 1.1) and feline (Type A/B/AB) donors across Bangladesh without exposing personal phone numbers.
        </p>
      </div>
      <DonorsClient />
    </PageShell>
  );
}
