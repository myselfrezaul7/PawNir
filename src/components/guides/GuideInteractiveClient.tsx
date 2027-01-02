"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Syringe,
} from "lucide-react";
import { ShareButton } from "@/components/shared/ShareButton";
import type { GuideDetail } from "@/data/guide-content";

const CHECK_STORAGE_KEY = "pawnir_guide_checks_v1";

interface GuideInteractiveClientProps {
  slug: string;
  title: string;
  summary: string;
  detail: GuideDetail;
}

function readStoredChecks(slug: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHECK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const list = parsed?.[slug];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveStoredChecks(slug: string, checkedIds: string[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(CHECK_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    parsed[slug] = checkedIds;
    window.localStorage.setItem(CHECK_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors
  }
}

const TOXICITY_META = {
  safe: {
    label: "Safe",
    badge:
      "border-emerald-500/30 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    card: "border-emerald-500/20 bg-emerald-500/[0.04]",
  },
  caution: {
    label: "Caution",
    badge: "border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-300",
    card: "border-amber-500/25 bg-amber-500/[0.04]",
  },
  toxic: {
    label: "Toxic",
    badge: "border-rose-500/30 bg-rose-500/12 text-rose-800 dark:text-rose-300",
    card: "border-rose-500/25 bg-rose-500/[0.04]",
  },
} as const;

export function GuideInteractiveClient({
  slug,
  title,
  summary,
  detail,
}: GuideInteractiveClientProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Hydrate saved checklist progress client-side to avoid SSR mismatch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCheckedIds(readStoredChecks(slug));
  }, [slug]);

  // Passive RAF-throttled reading progress bar (zero React re-renders or layout reads during scroll)
  useEffect(() => {
    let rafId = 0;
    let scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const measureScrollable = () => {
      scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    const onResize = () => {
      measureScrollable();
      onScroll();
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(document.documentElement);

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      saveStoredChecks(slug, next);
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedIds([]);
    saveStoredChecks(slug, []);
  };

  const checklist = detail.checklist ?? [];
  const completedCount = checklist.filter((item) => checkedIds.includes(item.id)).length;
  const pct = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  return (
    <>
      {/* 120Hz compositor-only reading progress bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-emerald-600 transition-none"
        style={{ transform: "scaleX(0)" }}
      />

      <div className="mt-6 space-y-6">
        {/* Top Share Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <ShareButton
            title={`${title} | PawNir`}
            text={summary}
            url={`https://pawnir.com/guides/${slug}`}
            label="Share Guide"
          />
          {checklist.length > 0 && (
            <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" />
              {completedCount}/{checklist.length} done
            </span>
          )}
        </div>

        {/* Key Takeaways */}
        <section className="glass-tile space-y-4 rounded-3xl p-5 sm:p-8">
          <h2 className="font-display text-xl font-bold">Essential Takeaways</h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {detail.intro}
          </p>
          <ul className="space-y-3 text-sm leading-relaxed text-foreground/90 sm:text-base">
            {detail.takeaways.map((tip) => (
              <li key={tip} className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Interactive Checklist */}
        {checklist.length > 0 && (
          <section className="glass-tile space-y-4 rounded-3xl p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold">
                  {detail.checklistTitle ?? "Interactive Checklist"}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Tap items as you complete them — progress saves automatically on this device.
                </p>
              </div>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={resetChecklist}
                  className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-background/80 px-3 text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3" /> Reset
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-emerald-700 dark:text-emerald-400">
                  {completedCount} of {checklist.length} completed
                </span>
                <span className="tabular-nums text-muted-foreground">{pct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <ul className="space-y-2">
              {checklist.map((item) => {
                const done = checkedIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      onClick={() => toggleItem(item.id)}
                      className={`flex min-h-12 w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                        done
                          ? "border-emerald-500/35 bg-emerald-500/10"
                          : "border-border/80 bg-background/70 hover:border-emerald-500/40"
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          done
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-muted-foreground/50 bg-surface"
                        }`}
                      >
                        {done && <Check className="size-3.5 stroke-[3]" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm font-medium leading-snug ${
                            done ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                        >
                          {item.text}
                        </span>
                        {item.tip && (
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {item.tip}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Safe vs. Toxic Quick Reference */}
        {detail.toxicity && detail.toxicity.length > 0 && (
          <section className="glass-tile space-y-4 rounded-3xl p-5 sm:p-8">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-5 text-rose-600 dark:text-rose-400" />
              <h2 className="font-display text-xl font-bold">
                {detail.toxicityTitle ?? "Safe vs. Toxic Quick Reference"}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {detail.toxicity.map((row) => {
                const meta = TOXICITY_META[row.status];
                return (
                  <div
                    key={row.item}
                    className={`rounded-2xl border p-3.5 ${meta.card}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold leading-snug text-foreground">
                        {row.item}
                      </h3>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {row.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Vaccination & Care Timeline */}
        {detail.timeline && detail.timeline.length > 0 && (
          <section className="glass-tile space-y-4 rounded-3xl p-5 sm:p-8">
            <div className="flex items-center gap-2">
              <Syringe className="size-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-xl font-bold">
                {detail.timelineTitle ?? "Vaccination Timeline"}
              </h2>
            </div>

            <ol className="space-y-3 border-l-2 border-emerald-500/30 pl-4">
              {detail.timeline.map((row) => (
                <li key={row.age} className="relative rounded-2xl border border-border/70 bg-background/70 p-3.5">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[22px] top-4 size-2.5 rounded-full border-2 border-background bg-emerald-600"
                  />
                  <span className="inline-flex rounded-full bg-emerald-600/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                    {row.age}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-foreground">{row.vaccine}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{row.note}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Local Bangladesh Tip + Toxicity Warning */}
        <section className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-400" />
          <div>
            <p className="font-bold text-amber-950 dark:text-amber-200">Bangladesh Care Tip</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900/90 sm:text-sm dark:text-amber-200/90">
              {detail.localTip}
            </p>
          </div>
        </section>

        <section className="flex items-start gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/8 p-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <p>
            <strong className="text-foreground">Emergency rule:</strong> Never give human medicines
            (especially Paracetamol / Napa) to cats or dogs. For urgent symptoms, dial{" "}
            <a href="tel:16358" className="font-bold text-rose-700 underline dark:text-rose-300">
              16358
            </a>{" "}
            or visit a verified clinic right away.
          </p>
        </section>
      </div>
    </>
  );
}
