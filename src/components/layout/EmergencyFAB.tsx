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
import { GlassButton } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { useLanguage } from "@/contexts/LanguageContext";

const ACTION_ROW =
  "flex min-h-11 w-full items-center gap-3 rounded-xl border border-border/70 bg-background/70 px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]";

const ICON_WRAP =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg";

/**
 * Floating emergency SOS action above the mobile bottom tab bar.
 * Opens a controlled Liquid Glass dialog with quick emergency actions.
 */
export function EmergencyFAB() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="fixed bottom-24 right-4 z-40 md:bottom-6 md:right-6">
        <GlassButton
          material="tinted"
          icon={<Siren className="size-5" />}
          iconPosition="start"
          aria-label={t.emergency.fabLabel}
          onClick={() => setOpen(true)}
          className="min-h-12 rounded-full bg-rose-600 px-4 text-white shadow-lg hover:bg-rose-700"
        >
          {t.emergency.button}
        </GlassButton>
      </div>

      <GlassDialog open={open} onOpenChange={setOpen}>
        <GlassDialogContent className="max-w-sm">
          <GlassDialogTitle>{t.emergency.title}</GlassDialogTitle>
          <GlassDialogDescription>{t.emergency.description}</GlassDialogDescription>

          <div className="mt-1 max-h-[55vh] min-h-0 space-y-2 overflow-y-auto pr-0.5">
            <a href="tel:16358" onClick={() => setOpen(false)} className={ACTION_ROW}>
              <span
                className={`${ICON_WRAP} bg-rose-600/15 text-rose-700 dark:text-rose-300`}
              >
                <Phone className="size-4" />
              </span>
              <span className="min-w-0 flex-1 break-words">{t.emergency.call}</span>
            </a>

            <Link
              href="/vets?emergency=1"
              onClick={() => setOpen(false)}
              className={ACTION_ROW}
            >
              <span
                className={`${ICON_WRAP} bg-emerald-600/15 text-emerald-700 dark:text-emerald-300`}
              >
                <Stethoscope className="size-4" />
              </span>
              <span className="min-w-0 flex-1 break-words">{t.emergency.vets}</span>
            </Link>

            <Link href="/report" onClick={() => setOpen(false)} className={ACTION_ROW}>
              <span
                className={`${ICON_WRAP} bg-amber-600/15 text-amber-800 dark:text-amber-300`}
              >
                <AlertTriangle className="size-4" />
              </span>
              <span className="min-w-0 flex-1 break-words">{t.emergency.report}</span>
            </Link>

            <Link
              href="/dogs/report"
              onClick={() => setOpen(false)}
              className={ACTION_ROW}
            >
              <span
                className={`${ICON_WRAP} bg-amber-600/15 text-amber-800 dark:text-amber-300`}
              >
                <Dog className="size-4" />
              </span>
              <span className="min-w-0 flex-1 break-words">{t.emergency.reportDog}</span>
            </Link>

            <Link
              href="/cats/report"
              onClick={() => setOpen(false)}
              className={ACTION_ROW}
            >
              <span
                className={`${ICON_WRAP} bg-emerald-600/15 text-emerald-700 dark:text-emerald-300`}
              >
                <Cat className="size-4" />
              </span>
              <span className="min-w-0 flex-1 break-words">{t.emergency.reportCat}</span>
            </Link>
          </div>

          <GlassDialogFooter>
            <GlassDialogClose className="w-full">{t.emergency.close}</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  );
}
