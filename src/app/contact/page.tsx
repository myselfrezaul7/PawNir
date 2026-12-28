import type { Metadata } from "next";
import { ArrowUpRight, Phone, Users } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassCard } from "@/components/liquid-glass";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { COMMUNITY_BRIDGES } from "@/data/animals";

export const metadata: Metadata = {
  title: "Contact PawNir — Emergency Helpline & Volunteer Community",
  description:
    "Get in touch with PawNir, join our dog and cat rescue volunteer communities across Bangladesh, or dial the toll-free DLS veterinary helpline 16358.",
  alternates: { canonical: "https://pawnir.com/contact" },
};

export default function ContactPage() {
  return (
    <PageShell>
      <section className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Get Involved
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Contact &amp; Community
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Need emergency vet guidance, want to foster, or looking to volunteer? Connect directly
          through the channels below.
        </p>
      </section>

      <section className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
        <GlassCard className="flex flex-col justify-between rounded-2xl border border-border/70 p-5">
          <div>
            <Phone className="size-6 text-emerald-700 dark:text-emerald-400" />
            <h2 className="mt-3 font-display text-xl font-bold">Emergency Vet Helpline</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Department of Livestock Services (DLS) toll-free national line across all 64
              districts.
            </p>
          </div>
          <GlassLinkButton
            href="tel:16358"
            material="tinted"
            className="mt-5 min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
          >
            Call 16358
          </GlassLinkButton>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between rounded-2xl border border-border/70 p-5">
          <div>
            <Users className="size-6 text-amber-700 dark:text-amber-400" />
            <h2 className="mt-3 font-display text-xl font-bold">Dog Rescue Community</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {COMMUNITY_BRIDGES.dogs.followers}. Post rescues, fosters, and adoption updates.
            </p>
          </div>
          <GlassLinkButton
            href={COMMUNITY_BRIDGES.dogs.groupUrl}
            external
            className="mt-5 min-h-11 w-full justify-center"
          >
            Join Dog Group <ArrowUpRight className="size-4" />
          </GlassLinkButton>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between rounded-2xl border border-border/70 p-5">
          <div>
            <Users className="size-6 text-rose-700 dark:text-rose-400" />
            <h2 className="mt-3 font-display text-xl font-bold">Cat Rescue Community</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {COMMUNITY_BRIDGES.cats.followers}. Post rescues, fosters, and adoption updates.
            </p>
          </div>
          <GlassLinkButton
            href={COMMUNITY_BRIDGES.cats.pageUrl}
            external
            className="mt-5 min-h-11 w-full justify-center"
          >
            Visit Cat Community <ArrowUpRight className="size-4" />
          </GlassLinkButton>
        </GlassCard>
      </section>

      <div className="mt-8">
        <GlassLinkButton href="/vets" className="min-h-11">
          Browse 145 Verified Vets
        </GlassLinkButton>
      </div>
    </PageShell>
  );
}
