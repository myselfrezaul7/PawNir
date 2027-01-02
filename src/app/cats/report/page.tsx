import type { Metadata } from "next";
import { AlertTriangle, ArrowUpRight, Phone } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { COMMUNITY_BRIDGES } from "@/data/animals";
import { LOST_REPORTS } from "@/data/lost-reports";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Report a Lost, Found or Injured Cat — Emergency SOS",
  description:
    "Emergency help for lost, found, or injured street cats in Bangladesh. Alert the 450K+ community, call DLS helpline 16358, or find a 24/7 vet on PawNir.",
  path: "/cats/report",
  keywords: [
    "report injured cat Bangladesh",
    "lost cat Dhaka",
    "street cat rescue 16358",
    "cat emergency SOS",
  ],
});

export default function CatsReportPage() {
  const reports = LOST_REPORTS.filter((r) => r.species === "cat");

  return (
    <PageShell>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Cats", path: "/cats" },
          { name: "Report Cat Emergency", path: "/cats/report" },
        ])}
      />
      <section className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600/15 px-3 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
          <AlertTriangle className="size-3.5" /> Cat Emergency Rescue
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Report a cat in need.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          For urgent injuries, call the nearest 24/7 vet or the toll-free DLS helpline{" "}
          <strong className="font-semibold text-foreground">16358</strong> immediately, then share
          area details and a clear photo with local rescuers.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <GlassLinkButton
            href="tel:16358"
            material="tinted"
            className="min-h-11 w-full justify-center bg-rose-600 text-white hover:bg-rose-700 sm:w-auto"
          >
            <Phone className="size-4" /> Call DLS 16358
          </GlassLinkButton>
          <GlassLinkButton href="/vets" className="min-h-11 w-full justify-center sm:w-auto">
            Find 24/7 Emergency Vet
          </GlassLinkButton>
          <GlassLinkButton
            href={COMMUNITY_BRIDGES.cats.pageUrl}
            external
            className="min-h-11 w-full justify-center sm:w-auto"
          >
            Alert 450K+ Community <ArrowUpRight className="size-4" />
          </GlassLinkButton>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold tracking-tight">Recent Nearby Reports</h2>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4">
          {reports.map((r) => (
            <div key={r.id} className="glass-tile gpu-card rounded-2xl border border-border/70 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-rose-600/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-rose-700 dark:text-rose-300">
                  {r.type}
                </span>
                <span className="text-xs text-muted-foreground">{r.area}, {r.city}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold">{r.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{r.description}</p>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
