"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Facebook, Heart, Instagram, Mail, Phone, Youtube } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function SiteFooter() {
  const { t } = useLanguage();

  const platformLinks = [
    { href: "/adopt", label: t.nav.adopt },
    { href: "/report", label: t.nav.report },
    { href: "/vets", label: t.nav.vets },
    { href: "/fosters", label: t.nav.fosters },
    { href: "/donors", label: t.nav.donors },
    { href: "/volunteer", label: t.nav.volunteer },
  ];

  const resourceLinks = [
    { href: "/resources", label: t.mobileNav.careLibrary },
    { href: "/guides", label: t.nav.guides },
    { href: "/quiz", label: t.nav.quiz },
    { href: "/memorial", label: t.nav.memorial },
    { href: "/dogs", label: t.mobileNav.dogsHub },
    { href: "/cats", label: t.mobileNav.catsHub },
  ];

  return (
    <footer className="cv-auto border-t border-border/70 bg-surface/65 pb-[calc(8.5rem_+_env(safe-area-inset-bottom))] md:pb-24">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-8 sm:pt-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
          {/* Brand & Integrated Utility Actions */}
          <div className="space-y-4 md:col-span-4">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2.5">
              <div className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-[#09090b] ring-1 ring-border">
                <Image
                  src="/pawnir-logo.webp"
                  alt="PawNir logo"
                  fill
                  sizes="40px"
                  className="object-contain p-1.5"
                />
              </div>
              <span className="font-display text-lg font-bold leading-none tracking-tight">
                {t.brand.name}
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t.footerUI.mission}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/donate"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background transition-opacity hover:opacity-90"
              >
                <Heart className="size-3.5" />
                <span>{t.footerUI.supportPaws}</span>
              </Link>
              <a
                href="tel:16358"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-background/80 px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Phone className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{t.footerUI.dlsShort}</span>
              </a>
            </div>
          </div>

          {/* Balanced Navigation Columns */}
          <div className="grid grid-cols-2 gap-6 md:col-span-5">
            <div>
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t.nav.platform}
              </h3>
              <ul className="space-y-0">
                {platformLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 w-full items-center text-sm text-foreground/80 transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t.footerUI.careResources}
              </h3>
              <ul className="space-y-0">
                {resourceLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 w-full items-center text-sm text-foreground/80 transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Connect Column */}
          <div className="space-y-3 md:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t.footerUI.connect}
            </h3>

            <div className="flex flex-wrap gap-2">
              <a
                href="https://www.facebook.com/kuttawaalaa/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PawNir & Kuttawaala on Facebook"
                className="inline-flex size-11 items-center justify-center rounded-xl border border-border/80 bg-background/70 text-foreground/75 transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <Facebook className="size-4" />
              </a>
              <a
                href="https://www.instagram.com/kutta_waala"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PawNir & Kuttawaala on Instagram"
                className="inline-flex size-11 items-center justify-center rounded-xl border border-border/80 bg-background/70 text-foreground/75 transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <Instagram className="size-4" />
              </a>
              <a
                href="https://www.youtube.com/@kuttawaala"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PawNir & Kuttawaala on YouTube"
                className="inline-flex size-11 items-center justify-center rounded-xl border border-border/80 bg-background/70 text-foreground/75 transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <Youtube className="size-4" />
              </a>
              <a
                href="https://www.tiktok.com/@kuttawaala"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PawNir & Kuttawaala on TikTok"
                className="inline-flex size-11 items-center justify-center rounded-xl border border-border/80 bg-background/70 text-foreground/75 transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
                </svg>
              </a>
            </div>

            <div className="flex flex-col text-sm text-muted-foreground">
              <Link
                href="/community"
                className="inline-flex min-h-11 items-center gap-2 font-medium text-foreground/85 transition-colors hover:text-foreground"
              >
                <Facebook className="size-4 text-emerald-700 dark:text-emerald-400" />
                {t.footerUI.joinCommunity}
              </Link>
              <a
                href="mailto:contact@pawnir.com"
                className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-foreground"
              >
                <Mail className="size-4 text-emerald-700 dark:text-emerald-400" />
                contact@pawnir.com
              </a>
            </div>
          </div>
        </div>

        {/* Clean Bottom Hairline Strip */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-5 text-xs text-muted-foreground sm:flex-row">
          <p className="text-center sm:text-left">
            © 2020–{new Date().getFullYear()} {t.footerUI.rights}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/about" className="inline-flex min-h-11 items-center transition-colors hover:text-foreground">
              {t.footerUI.about}
            </Link>
            <Link href="/faq" className="inline-flex min-h-11 items-center transition-colors hover:text-foreground">
              {t.nav.faq}
            </Link>
            <Link href="/contact" className="inline-flex min-h-11 items-center transition-colors hover:text-foreground">
              {t.footerUI.contact}
            </Link>
            <a
              href="https://www.petbhai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-0.5 font-medium text-foreground transition-colors hover:underline"
            >
              PetBhai.com <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
