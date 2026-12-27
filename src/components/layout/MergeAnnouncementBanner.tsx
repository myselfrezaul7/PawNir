"use client";

import { X } from "lucide-react";

const STORAGE_KEY = "pawnir_merge_banner_dismissed";

export function MergeAnnouncementBanner() {
  const handleDismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    document.documentElement.dataset.mergeBannerDismissed = "true";
  };

  return (
    <div
      data-merge-banner
      role="region"
      aria-label="PawNir unification announcement"
      className="relative z-50 border-b border-emerald-700/20 bg-emerald-700 text-white dark:border-emerald-400/20 dark:bg-emerald-900"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 text-xs leading-snug sm:px-8 sm:text-[13px]">
        <p className="min-w-0 font-medium">
          Kuttawaala and Catwaala have united! Everything you need for street dogs and cats is now
          together on Pawnir.
        </p>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-white"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
