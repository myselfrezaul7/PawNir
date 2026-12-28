import type { Metadata } from "next";
import { Hand } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { VolunteerFormClient } from "@/components/volunteer/VolunteerFormClient";

export const metadata: Metadata = {
  title: "Be a Volunteer — Join the Rescue Squad",
  description:
    "Join PawNir's unified Rescue Squad for dog and cat rescue, fostering, vet transport, and adoption events across Bangladesh.",
  alternates: { canonical: "https://pawnir.com/volunteer" },
};

export default function VolunteerPage() {
  return (
    <PageShell>
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <div className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <Hand className="size-7" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Join the Rescue Squad
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-lg">
          We need more hands to comfort rescues (and scoop litter). Whether you can foster, transport, or help with events, we have a spot for you.
        </p>
      </div>
      <VolunteerFormClient />
    </PageShell>
  );
}
