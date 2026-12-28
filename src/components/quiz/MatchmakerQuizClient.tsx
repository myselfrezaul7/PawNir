"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import { ANIMALS } from "@/data/animals";
import { MATCHMAKER_QUIZ } from "@/data/community";

export function MatchmakerQuizClient() {
  const [answers, setAnswers] = useState<Record<string, "dog" | "cat" | "either">>({});
  const [step, setStep] = useState(0);

  const isDone = step >= MATCHMAKER_QUIZ.length;
  const currentQ = MATCHMAKER_QUIZ[step];

  const result = useMemo(() => {
    let dogScore = 0;
    let catScore = 0;
    Object.values(answers).forEach((v) => {
      if (v === "dog") dogScore += 1;
      else if (v === "cat") catScore += 1;
      else {
        dogScore += 0.5;
        catScore += 0.5;
      }
    });
    if (dogScore > catScore) return "dog" as const;
    if (catScore > dogScore) return "cat" as const;
    return "either" as const;
  }, [answers]);

  const recommendations = useMemo(() => {
    if (result === "either") return ANIMALS.slice(0, 3);
    const matching = ANIMALS.filter((a) => a.species === result);
    return (matching.length > 0 ? matching : ANIMALS).slice(0, 3);
  }, [result]);

  const handleSelect = (qId: string, affinity: "dog" | "cat" | "either") => {
    setAnswers((prev) => ({ ...prev, [qId]: affinity }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  if (isDone) {
    const label =
      result === "dog"
        ? "Loyal Deshi Dog"
        : result === "cat"
          ? "Cozy Rescued Cat"
          : "Either a Dog or Cat";
    const guideHref = result === "cat" ? "/guides/new-kitten-checklist" : "/guides/new-dog-checklist";

    return (
      <div className="space-y-8">
        <div className="glass-tile gpu-card rounded-3xl border-emerald-500/30 p-6 text-center sm:p-10">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="size-3.5" /> Your Match
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {label}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            Based on your home setup and daily rhythm, here are adoptable companions currently waiting for a loving family.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={guideHref}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-700 px-6 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Read First-Week Checklist
            </Link>
            <GlassButton type="button" className="min-h-11 px-5" onClick={reset}>
              <RotateCcw className="size-4" /> Retake Quiz
            </GlassButton>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {recommendations.map((pet) => (
            <Link
              key={pet.id}
              href={`/adopt/${pet.id}`}
              className="glass-tile gpu-card group rounded-2xl p-4 sm:rounded-3xl sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold group-hover:text-emerald-700 sm:text-lg dark:group-hover:text-emerald-400">
                  {pet.name}
                </h3>
                <span className="inline-flex shrink-0 items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-emerald-800 dark:text-emerald-300">
                  {pet.species}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {pet.age} · {pet.area}
              </p>
              <p className="mt-3 line-clamp-2 text-xs text-muted-foreground sm:text-sm">{pet.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 sm:text-sm dark:text-emerald-400">
                Meet {pet.name} <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-tile gpu-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        <span>
          Question {step + 1} of {MATCHMAKER_QUIZ.length}
        </span>
        <span>{Math.round(((step + 1) / MATCHMAKER_QUIZ.length) * 100)}%</span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-emerald-600 transition-[width] duration-300"
          style={{ width: `${((step + 1) / MATCHMAKER_QUIZ.length) * 100}%` }}
        />
      </div>

      <h2 className="mt-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">
        {currentQ.question}
      </h2>

      <div className="mt-6 space-y-3">
        {currentQ.options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => handleSelect(currentQ.id, opt.speciesAffinity)}
            className="flex min-h-14 w-full items-center justify-between rounded-2xl border border-border bg-background/70 px-5 py-3 text-left text-sm font-medium transition-colors hover:border-emerald-500/60 hover:bg-emerald-500/5 sm:text-base"
          >
            <span>{opt.label}</span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
          </button>
        ))}
      </div>
    </div>
  );
}
