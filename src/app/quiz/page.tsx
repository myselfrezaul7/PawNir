import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { MatchmakerQuizClient } from "@/components/quiz/MatchmakerQuizClient";

export const metadata: Metadata = {
  title: "Companion Matchmaker Quiz",
  description:
    "Answer three quick questions to find whether a rescued Deshi dog or cozy cat fits your home and daily routine best.",
  alternates: { canonical: "https://pawnir.com/quiz" },
};

export default function QuizPage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          Adopt Responsibly
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Companion Matchmaker
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Not sure whether to welcome a loyal Deshi dog or a rescued cat? Take this quick 3-question matchmaker.
        </p>
      </div>
      <MatchmakerQuizClient />
    </PageShell>
  );
}
