import type { Metadata } from "next";
import { Hand } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { VolunteerFormClient } from "@/components/volunteer/VolunteerFormClient";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Join PawNir's unified Rescue Squad for dog and cat rescue, fostering, vet transport, and adoption events across Bangladesh.";

export const metadata: Metadata = buildPageMetadata({
  title: "Be a Volunteer — Join the Rescue Team",
  description: DESCRIPTION,
  path: "/volunteer",
  keywords: [
    "animal rescue volunteer Bangladesh",
    "dog rescue volunteer Dhaka",
    "cat foster volunteer Bangladesh",
    "PawNir rescue squad",
  ],
});

export default function VolunteerPage() {
  return (
    <PageShell>
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Volunteer", path: "/volunteer" }])} />
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <div className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <Hand className="size-7" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Join the Rescue Team
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-lg">
          We need more hands to comfort rescues (and scoop litter). Whether you can foster,
          transport, or help with events, we have a spot for you.
        </p>
      </div>
      <VolunteerFormClient />
    </PageShell>
  );
}
