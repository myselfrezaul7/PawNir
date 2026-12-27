"use client";

import Link from "next/link";
import { Megaphone } from "lucide-react";
import { GlassCard } from "@/components/liquid-glass";
import { useLanguage } from "@/contexts/LanguageContext";
import { SPONSOR_SLOTS } from "@/data/community";

interface SponsorAdBannerProps {
  placement?: "home" | "vets" | "adopt";
  className?: string;
}

/**
 * Clearly labeled open sponsor placement. Renders only truthful slot data
 * from SPONSOR_SLOTS (or localized open-slot fallbacks) — never fake brands.
 */
export function SponsorAdBanner({
  placement = "home",
  className = "",
}: SponsorAdBannerProps) {
  const { t } = useLanguage();

  const slotActive = SPONSOR_SLOTS.some(
    (slot) => slot.placement === placement && slot.active,
  );
  if (!slotActive) return null;

  const label =
    placement === "vets" ? t.sponsor.vetsLabel : t.sponsor.defaultLabel;
  const description =
    placement === "vets" ? t.sponsor.vetsDescription : t.sponsor.defaultDescription;

  return (
    <GlassCard
      className={`min-w-0 rounded-2xl border border-dashed border-border/80 p-4 sm:p-5 ${className}`.trim()}
    >
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <Megaphone className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {t.sponsor.eyebrow}
            </p>
            <p className="mt-0.5 break-words text-sm font-semibold text-foreground">
              {label}
            </p>
            <p className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
            <p className="mt-2 break-words text-xs text-muted-foreground">
              {t.sponsor.disclosure}
            </p>
          </div>
        </div>

        <Link
          href="/contact"
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-full border border-border bg-background px-4 text-center text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] sm:w-auto"
        >
          {t.sponsor.cta}
        </Link>
      </div>
    </GlassCard>
  );
}
