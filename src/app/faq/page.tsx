import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FaqClient } from "@/components/faq/FaqClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_SECTIONS } from "@/data/faq";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Frequently Asked Questions",
  description:
    "Answers about emergency veterinary help (16358), free adoption, foster care, private blood donor matching, and the Kuttawaala & Catwaala unification.",
  path: "/faq",
  keywords: ["PawNir FAQ", "Kuttawaala Catwaala FAQ", "DLS 16358 Bangladesh", "pet adoption FAQ"],
});

const FAQ_JSON_LD: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_SECTIONS.flatMap((section) =>
    section.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  ),
};

export default function FaqPage() {
  return (
    <PageShell>
      <JsonLd data={FAQ_JSON_LD} />
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          Help Center
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Clear guidance for rescues, adopters, blood donors, and families across Bangladesh.
        </p>
      </div>
      <div className="max-w-3xl">
        <FaqClient />
      </div>
    </PageShell>
  );
}
