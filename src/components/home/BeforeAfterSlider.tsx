"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { MoveHorizontal } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export interface BeforeAfterSliderProps {
  className?: string;
  caption?: string;
}

const DEFAULT_POSITION = 55;

/**
 * 120Hz / VRR-native before/after comparison slider.
 * Pointer drags update CSS variables directly via requestAnimationFrame
 * so zero React re-renders occur during pointer motion.
 */
export function BeforeAfterSlider({ className = "", caption }: BeforeAfterSliderProps) {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<number>(DEFAULT_POSITION);
  const [ariaValue, setAriaValue] = useState(DEFAULT_POSITION);

  const applyPosition = useCallback((pct: number) => {
    const clamped = Math.min(95, Math.max(5, Math.round(pct * 10) / 10));
    pendingRef.current = clamped;
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = containerRef.current;
      if (el) {
        el.style.setProperty("--slider-pos", `${pendingRef.current}%`);
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      applyPosition(pct);
    },
    [applyPosition],
  );

  return (
    <div className={`min-w-0 ${className}`.trim()}>
      <div
        ref={containerRef}
        style={{ "--slider-pos": `${DEFAULT_POSITION}%` } as CSSProperties}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pointerType === "mouse") return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setAriaValue(Math.round(pendingRef.current))}
        className="group relative aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-2xl border border-border/80 bg-muted focus-within:ring-2 focus-within:ring-emerald-600 focus-within:ring-offset-2 focus-within:ring-offset-background dark:focus-within:ring-emerald-400"
      >
        {/* Base layer: healthy grown dog & cat today */}
        <Image
          src="/hero-bangladesh-stray-vector-02.webp"
          alt="Healthy grown Deshi dog and cat together today after rescue"
          fill
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-contain p-4"
          draggable={false}
        />

        {/* Overlay layer: rescue-day newborn puppy & kitten */}
        <div
          className="absolute inset-0 will-change-[clip-path]"
          style={{ clipPath: "inset(0 calc(100% - var(--slider-pos)) 0 0)" }}
        >
          <Image
            src="/hero-baby-stray-sleeping-vector.webp"
            alt="Rescued newborn Deshi puppy and kitten sleeping safely together on rescue day"
            fill
            sizes="(max-width: 1024px) 100vw, 560px"
            className="object-contain p-4 saturate-[0.85]"
            draggable={false}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-sky-950/10" />
        </div>

        {/* Corner labels */}
        <span className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center rounded-full border border-border/70 bg-background/85 px-2.5 py-1 text-[11px] font-semibold text-foreground backdrop-blur">
          {t.stories.before}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 z-20 inline-flex items-center rounded-full border border-border/70 bg-background/85 px-2.5 py-1 text-[11px] font-semibold text-foreground backdrop-blur">
          {t.stories.after}
        </span>

        {/* Divider line & thumb driven by GPU transform */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-full will-change-transform"
          style={{ transform: "translate3d(var(--slider-pos), 0, 0)" }}
        >
          <div className="h-full w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.2)]" />
          <div className="absolute top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-md backdrop-blur">
            <MoveHorizontal className="size-4" />
          </div>
        </div>

        {/* Keyboard-accessible range control */}
        <input
          type="range"
          min={5}
          max={95}
          value={ariaValue}
          aria-label={t.stories.sliderLabel}
          onChange={(e) => {
            const v = Number(e.target.value);
            setAriaValue(v);
            applyPosition(v);
          }}
          className="sr-only"
        />
      </div>

      {caption ? (
        <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{caption}</p>
      ) : null}
    </div>
  );
}
