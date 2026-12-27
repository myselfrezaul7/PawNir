"use client";

import Image from "next/image";
import { useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export interface BeforeAfterSliderProps {
  className?: string;
  caption?: string;
}

const DEFAULT_POSITION = 55;

export function BeforeAfterSlider({ className = "", caption }: BeforeAfterSliderProps) {
  const { t } = useLanguage();
  const [position, setPosition] = useState(DEFAULT_POSITION);

  return (
    <div className={`min-w-0 ${className}`.trim()}>
      <div className="group relative aspect-[4/3] w-full select-none overflow-hidden rounded-2xl border border-border bg-muted group-focus-within:ring-2 group-focus-within:ring-emerald-600 group-focus-within:ring-offset-2 group-focus-within:ring-offset-background dark:group-focus-within:ring-emerald-400 sm:aspect-[16/10]">
        {/* Base layer: healthy grown dog & cat today (right side of the divider). */}
        <Image
          src="/hero-bangladesh-stray-vector-02.png"
          alt="Healthy grown Deshi dog and cat together today after rescue"
          fill
          sizes="(max-width: 1024px) 100vw, 620px"
          className="object-contain p-3 sm:p-5"
          draggable={false}
        />

        {/* Overlay layer: rescue-day newborn puppy & kitten, clipped from the left. */}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          <Image
            src="/hero-baby-stray-sleeping-vector.png"
            alt="Rescued newborn Deshi puppy and kitten sleeping safely together on rescue day"
            fill
            sizes="(max-width: 1024px) 100vw, 620px"
            className="object-contain p-3 saturate-[0.85] sm:p-5"
            draggable={false}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-sky-950/10"
          />
        </div>

        {/* Corner labels */}
        <span className="pointer-events-none absolute left-3 top-3 z-20 inline-flex max-w-[calc(50%-1.25rem)] items-center rounded-full border border-border/70 bg-background/85 px-2.5 py-1 text-[11px] font-semibold leading-snug text-foreground shadow-sm backdrop-blur sm:text-xs">
          <span className="truncate">{t.stories.before}</span>
        </span>
        <span className="pointer-events-none absolute right-3 top-3 z-20 inline-flex max-w-[calc(50%-1.25rem)] items-center rounded-full border border-border/70 bg-background/85 px-2.5 py-1 text-[11px] font-semibold leading-snug text-foreground shadow-sm backdrop-blur sm:text-xs">
          <span className="truncate">{t.stories.after}</span>
        </span>

        {/* Divider line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.25)]"
          style={{ left: `${position}%` }}
        />

        {/* Draggable handle indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${position}%` }}
        >
          <span className="flex size-11 min-h-11 min-w-11 items-center justify-center rounded-full border-2 border-white bg-background text-foreground shadow-[0_4px_16px_rgba(0,0,0,0.35)] ring-1 ring-black/25 group-focus-within:ring-4 group-focus-within:ring-emerald-500 dark:group-focus-within:ring-emerald-400">
            <MoveHorizontal aria-hidden="true" className="size-5" />
          </span>
        </div>

        {/* Invisible native range: pointer/touch drag plus keyboard arrows, Home and End. */}
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={t.stories.sliderLabel}
          className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      {caption && (
        <p className="mt-2 break-words text-sm font-medium leading-snug text-foreground">
          {caption}
        </p>
      )}
      <p
        className={`${caption ? "mt-1" : "mt-2"} text-xs leading-relaxed text-muted-foreground`}
      >
        {t.stories.sliderHint}
      </p>
    </div>
  );
}

export default BeforeAfterSlider;
