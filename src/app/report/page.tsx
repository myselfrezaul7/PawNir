import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AlertTriangle, Cat, Dog, Phone, Stethoscope } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassCard } from "@/components/liquid-glass";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";

export const metadata: Metadata = {
  title: "Emergency Animal Rescue Report — Lost, Found or Injured",
  description:
    "Start an emergency rescue report for a lost, found, or injured dog or cat in Bangladesh. Call DLS helpline 16358, find a 24/7 vet, or choose a species to report.",
  alternates: { canonical: "https://pawnir.com/report" },
};

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ species?: string }>;
}) {
  const { species } = await searchParams;

  if (species === "dog") redirect("/dogs/report");
  if (species === "cat") redirect("/cats/report");

  return (
    <PageShell>
      <section className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600/15 px-3 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
          <AlertTriangle className="size-3.5" />
          Emergency Triage
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          An animal needs help now?
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Choose the species below to open its emergency rescue flow, or call the free DLS
          helpline{" "}
          <strong className="font-semibold text-foreground">16358</strong> for government
          veterinary support. For urgent injuries, call the nearest 24/7 vet or DLS
          immediately.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <GlassLinkButton
            href="tel:16358"
            material="tinted"
            className="min-h-11 w-full justify-center bg-rose-600 text-white hover:bg-rose-700 sm:w-auto"
          >
            <Phone className="size-4" /> Call DLS 16358
          </GlassLinkButton>
          <GlassLinkButton
            href="/vets?emergency=1"
            className="min-h-11 w-full justify-center sm:w-auto"
          >
            <Stethoscope className="size-4" /> Find 24/7 Emergency Vet
          </GlassLinkButton>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <GlassCard className="min-w-0 rounded-2xl border border-border/70 p-5">
          <span
            aria-hidden="true"
            className="inline-flex size-11 items-center justify-center rounded-xl bg-amber-600/15 text-amber-800 dark:text-amber-300"
          >
            <Dog className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold">Dog rescue report</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Start an emergency rescue report for a lost, found, or injured street dog or
            puppy. Share the location so nearby rescuers can respond.
          </p>
          <GlassLinkButton
            href="/dogs/report"
            className="mt-4 min-h-11 w-full justify-center"
          >
            Report a dog
          </GlassLinkButton>
        </GlassCard>

        <GlassCard className="min-w-0 rounded-2xl border border-border/70 p-5">
          <span
            aria-hidden="true"
            className="inline-flex size-11 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-300"
          >
            <Cat className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold">Cat rescue report</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Start an emergency rescue report for a lost, found, or injured street cat or
            kitten. Share the location so nearby rescuers can respond.
          </p>
          <GlassLinkButton
            href="/cats/report"
            className="mt-4 min-h-11 w-full justify-center"
          >
            Report a cat
          </GlassLinkButton>
        </GlassCard>
      </section>

      <p className="mt-6 max-w-3xl text-sm text-muted-foreground">
        A full 4-step guided rescue wizard with a map-based location picker is planned for
        Phase 4. For now, choose a species above or call DLS 16358 for immediate guidance.
      </p>
    </PageShell>
  );
}
