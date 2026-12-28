import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { ReportWizardClient } from "@/components/report/ReportWizardClient";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";

const DESCRIPTION =
  "Submit a guided 4-step rescue report for lost, found, or injured street dogs and cats across Bangladesh, or dial the toll-free DLS vet helpline 16358.";

export const metadata: Metadata = {
  title: "Report a Lost, Found or Injured Animal — PawNir SOS",
  description: DESCRIPTION,
  keywords: [
    "report injured animal Bangladesh",
    "lost pet alert Dhaka",
    "found dog report",
    "injured cat rescue",
    "animal emergency 16358",
  ],
  alternates: { canonical: "https://pawnir.com/report" },
  openGraph: {
    title: "Report a Lost, Found or Injured Animal | PawNir SOS",
    description: DESCRIPTION,
    url: "https://pawnir.com/report",
    type: "website",
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Report an Animal in Need — PawNir SOS",
    description:
      "Alert local dog and cat rescuers with a pinned map location and photos, or call the DLS helpline 16358 for emergencies.",
    images: [SITE_TWITTER_IMAGE],
  },
};

export default function ReportPage() {
  return (
    <PageShell>
      <section className="mx-auto mb-8 max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-rose-700 dark:text-rose-300">
          Emergency Rescue Wizard
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Report an animal in need
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Share the situation, pin the exact location on the map, and alert local dog and cat
          rescuers across Bangladesh.
        </p>
      </section>

      <ReportWizardClient />
    </PageShell>
  );
}
