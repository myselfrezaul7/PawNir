"use client";

import { ArrowUpRight, ShieldCheck, ShoppingBag } from "lucide-react";
import { GlassCard } from "@/components/liquid-glass";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { useLanguage } from "@/contexts/LanguageContext";

interface PromoPetBhaiProps {
  className?: string;
}

export function PromoPetBhai({ className = "" }: PromoPetBhaiProps) {
  const { t } = useLanguage();

  return (
    <GlassCard
      className={`flex h-full min-w-0 flex-col justify-between rounded-3xl border border-border/70 p-5 sm:p-6 ${className}`.trim()}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"
          >
            <ShoppingBag className="size-5" />
          </span>
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-emerald-600/15 px-2.5 py-1 text-[11px] font-semibold leading-snug text-emerald-700 dark:text-emerald-300">
            <ShieldCheck aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="min-w-0 break-words">{t.promo.eyebrow}</span>
          </span>
        </div>

        <h3 className="mt-4 break-words font-display text-2xl font-bold tracking-tight">
          {t.promo.title}
        </h3>
        <p className="mt-2 break-words text-sm leading-relaxed text-muted-foreground">
          {t.promo.body}
        </p>
      </div>

      <div className="mt-5 min-w-0">
        <p className="break-words rounded-2xl border border-border/70 bg-surface px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          {t.promo.disclosure}
        </p>
        <GlassLinkButton
          href="https://www.petbhai.com"
          external
          className="mt-4 min-h-11 w-full justify-center"
        >
          {t.promo.cta}
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </GlassLinkButton>
      </div>
    </GlassCard>
  );
}

export default PromoPetBhai;
