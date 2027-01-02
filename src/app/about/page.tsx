import type { Metadata } from "next";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { VET_STATS } from "@/data/vets";
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About PawNir — Uniting Kuttawaala & Catwaala",
  description:
    "Learn how Kuttawaala and Catwaala united under PawNir to build Bangladesh's single, verified animal welfare, rescue, adoption, and veterinary care platform.",
  path: "/about",
  keywords: ["About PawNir", "Kuttawaala Catwaala merge", "Bangladesh animal welfare non-profit"],
});

const ABOUT_JSON_LD: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About PawNir — Uniting Kuttawaala & Catwaala",
  url: `${SITE_URL}/about`,
  description:
    "Bangladesh's unified animal safety, veterinary care, rescue, adoption, blood donor, and foster platform uniting Kuttawaala and Catwaala.",
};

const BREADCRUMB_JSON_LD = buildBreadcrumbJsonLd([{ name: "About", path: "/about" }]);

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd data={ABOUT_JSON_LD} />
      <JsonLd data={BREADCRUMB_JSON_LD} />
      <section className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" /> Non-Profit Animal Welfare Mission
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Stronger together under PawNir.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          For years, <strong className="font-semibold text-foreground">Kuttawaala</strong> (dogs)
          and <strong className="font-semibold text-foreground">Catwaala</strong> (cats) served
          hundreds of thousands of Bangladeshi animal lovers on separate websites. Today, we unite
          our directories, guides, rescue communities, blood donor registry, and foster networks
          under one flagship platform: <strong className="font-semibold text-foreground">PawNir</strong>.
        </p>
      </section>

      <section className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
        <div className="glass-tile gpu-card rounded-2xl p-5">
          <p className="font-display text-3xl font-bold">{VET_STATS.totalClinics}</p>
          <p className="mt-1 text-xs text-muted-foreground">Unique verified vet centers</p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-5">
          <p className="font-display text-3xl font-bold">{VET_STATS.districtsCovered}</p>
          <p className="mt-1 text-xs text-muted-foreground">Districts covered across Bangladesh</p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-5">
          <p className="font-display text-3xl font-bold">100%</p>
          <p className="mt-1 text-xs text-muted-foreground">Free community adoptions &amp; support</p>
        </div>
      </section>

      <section className="mt-10 max-w-3xl rounded-3xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold">Official E-Commerce Partner: PetBhai.com</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          PetBhai.com is our external e-commerce partner for trusted dog and cat nutrition, litter,
          collars, and care essentials delivered across Bangladesh. PawNir links transparently to
          PetBhai and does not process retail checkout in-app.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <GlassLinkButton href="https://www.petbhai.com" external className="min-h-11">
            Visit PetBhai Store <ArrowUpRight className="size-4" />
          </GlassLinkButton>
          <GlassLinkButton href="/contact" className="min-h-11">
            Contact &amp; Volunteer
          </GlassLinkButton>
        </div>
      </section>
    </PageShell>
  );
}
