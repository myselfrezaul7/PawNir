import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { PrintButton } from "@/components/adopt/PrintButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Printable Free Adoption Agreement",
  description:
    "Standard free adoption agreement for rescued dogs and cats in Bangladesh. Print or save as PDF for rescuer and adopter sign-off.",
  path: "/adoption-form",
  keywords: ["pet adoption agreement Bangladesh", "free adoption form PDF", "PawNir adoption contract"],
});

const BREADCRUMB_JSON_LD = buildBreadcrumbJsonLd([
  { name: "Adopt", path: "/adopt" },
  { name: "Adoption Agreement", path: "/adoption-form" },
]);

export default function AdoptionFormPage() {
  return (
    <PageShell>
      <JsonLd data={BREADCRUMB_JSON_LD} />
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center print:hidden">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Responsible Adoption
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Adoption Agreement Form
          </h1>
        </div>
        <PrintButton />
      </div>

      <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-border bg-surface p-6 sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <header className="border-b border-border pb-4">
          <h2 className="font-display text-2xl font-bold">PawNir Free Adoption Agreement</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            pawnir.com · Uniting Kuttawaala &amp; Catwaala · Bangladesh
          </p>
        </header>

        <section className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-border/70 p-3">Pet Name / Species: ___________________</div>
          <div className="rounded-xl border border-border/70 p-3">Age / Sex: ___________________</div>
          <div className="rounded-xl border border-border/70 p-3">Adopter Name: ___________________</div>
          <div className="rounded-xl border border-border/70 p-3">Phone &amp; Area: ___________________</div>
          <div className="rounded-xl border border-border/70 p-3">Rescuer Name: ___________________</div>
          <div className="rounded-xl border border-border/70 p-3">Date: ___________________</div>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-muted-foreground">
          <h3 className="font-display text-base font-bold text-foreground">Adopter Commitments</h3>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>This adoption is 100% free. No fee is charged or permitted for rescued animals.</li>
            <li>Provide safe shelter, clean water, proper food, vaccinations, and timely vet care.</li>
            <li>For cats: ensure windows and balconies are safely netted to prevent falls.</li>
            <li>Never abandon, abuse, re-sell, or pass on the animal without informing the rescuer.</li>
            <li>Share periodic well-being updates with the rescuer/foster parent.</li>
          </ul>
        </section>

        <section className="grid gap-8 pt-6 text-sm sm:grid-cols-2">
          <div>
            <div className="h-10 border-b border-foreground/40" />
            <p className="mt-1.5 text-xs text-muted-foreground">Adopter Signature &amp; Date</p>
          </div>
          <div>
            <div className="h-10 border-b border-foreground/40" />
            <p className="mt-1.5 text-xs text-muted-foreground">Rescuer / Foster Signature &amp; Date</p>
          </div>
        </section>
      </article>
    </PageShell>
  );
}
