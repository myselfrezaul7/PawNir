"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  Cat,
  Dog,
  Phone,
  Siren,
  Stethoscope,
} from "lucide-react";
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from "@/components/liquid-glass/glass-popover";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const ACTION_ROW =
  "flex min-h-10 w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left text-sm font-medium transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]";

const ICON_WRAP =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-xl";

/**
 * Floating desktop emergency SOS trigger that morphs directly into a verbatim
 * onemorethink.dev GlassPopover (from="bottom", over="edge", side="top").
 */
export function EmergencyFAB() {
  const isDesktop = useMediaQuery("(min-width: 768px)", false);
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  if (!isDesktop) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 hidden md:block print:hidden">
      <GlassPopover open={open} onOpenChange={setOpen} from="bottom" tempo="quick" surface="hybrid">
        <GlassPopoverTrigger
          aria-label={t.emergency.fabLabel}
          className="h-12! border-rose-600/40! px-4! font-semibold! text-rose-700! shadow-lg dark:border-rose-400/45! dark:text-rose-300!"
        >
          <Siren className="size-4.5" />
          <span>{t.emergency.button}</span>
        </GlassPopoverTrigger>

        <GlassPopoverContent over="edge" side="top" align="end" className="w-80">
          <GlassPopoverTitle>{t.emergency.title}</GlassPopoverTitle>
          <GlassPopoverDescription>{t.emergency.description}</GlassPopoverDescription>

          <div className="flex flex-col gap-1">
            <a href="tel:16358" onClick={() => setOpen(false)} className={ACTION_ROW}>
              <span className={`${ICON_WRAP} bg-rose-600/15 text-rose-700 dark:text-rose-300`}>
                <Phone className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate">{t.emergency.call}</span>
            </a>

            <Link
              href="/vets?emergency=1"
              onClick={() => setOpen(false)}
              className={ACTION_ROW}
            >
              <span className={`${ICON_WRAP} bg-emerald-600/15 text-emerald-700 dark:text-emerald-300`}>
                <Stethoscope className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate">{t.emergency.vets}</span>
            </Link>

            <Link href="/report" onClick={() => setOpen(false)} className={ACTION_ROW}>
              <span className={`${ICON_WRAP} bg-amber-600/15 text-amber-800 dark:text-amber-300`}>
                <AlertTriangle className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate">{t.emergency.report}</span>
            </Link>

            <Link href="/dogs/report" onClick={() => setOpen(false)} className={ACTION_ROW}>
              <span className={`${ICON_WRAP} bg-amber-600/15 text-amber-800 dark:text-amber-300`}>
                <Dog className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate">{t.emergency.reportDog}</span>
            </Link>

            <Link href="/cats/report" onClick={() => setOpen(false)} className={ACTION_ROW}>
              <span className={`${ICON_WRAP} bg-emerald-600/15 text-emerald-700 dark:text-emerald-300`}>
                <Cat className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate">{t.emergency.reportCat}</span>
            </Link>
          </div>

          <GlassPopoverClose className="w-full">{t.emergency.close}</GlassPopoverClose>
        </GlassPopoverContent>
      </GlassPopover>
    </div>
  );
}
