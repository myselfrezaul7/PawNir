import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { FaqClient } from "@/components/faq/FaqClient";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about emergency veterinary help (16358), free adoption, foster care, private blood donor matching, and the Kuttawaala & Catwaala unification.",
  alternates: { canonical: "https://pawnir.com/faq" },
};

export default function FaqPage() {
  return (
    <PageShell>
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
