import type { Metadata } from "next";
import { Hand } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { VolunteerFormClient } from "@/components/volunteer/VolunteerFormClient";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";

const DESCRIPTION =
  "Join PawNir's unified Rescue Squad for dog and cat rescue, fostering, vet transport, and adoption events across Bangladesh.";

export const metadata: Metadata = {
  title: "Be a Volunteer — Join the Rescue Team",
  description: DESCRIPTION,
  alternates: { canonical: "https://pawnir.com/volunteer" },
  openGraph: {
    title: "Be a Volunteer — Join the Rescue Team | PawNir",
    description: DESCRIPTION,
    url: "https://pawnir.com/volunteer",
    type: "website",
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Be a Volunteer — Join the Rescue Team | PawNir",
    description: DESCRIPTION,
    images: [SITE_TWITTER_IMAGE],
  },
};

export default function VolunteerPage() {
  return (
    <PageShell>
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
