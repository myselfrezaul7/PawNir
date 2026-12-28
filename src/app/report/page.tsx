import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { ReportWizardClient } from "@/components/report/ReportWizardClient";

export const metadata: Metadata = {
  title: "Report a Lost, Found or Injured Animal — PawNir SOS",
  description:
    "Submit a guided 4-step rescue report for lost, found, or injured street dogs and cats across Bangladesh, or dial the toll-free DLS vet helpline 16358.",
  alternates: { canonical: "https://pawnir.com/report" },
};

export default function ReportPage() {
  return (
    <PageShell>
      <section className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Emergency Rescue Wizard
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Report an animal in need
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Share the situation, pin the approximate location, and notify local rescuers in four
          quick steps.
        </p>
      </section>

      <ReportWizardClient />
    </PageShell>
  );
}
