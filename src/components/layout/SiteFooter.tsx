"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Facebook, Heart, Instagram, Mail, Phone, Youtube } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const QUICK_LINKS = [
  { href: "/adopt", label: "Adopt a Pet" },
  { href: "/report", label: "Report a Rescue" },
  { href: "/vets", label: "Find a Vet" },
  { href: "/fosters", label: "Fosters & Shelters" },
  { href: "/donors", label: "Blood Donors" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/donate", label: "Donate" },
];

const CARE_RESOURCES = [
  { href: "/resources", label: "Care Library" },
  { href: "/quiz", label: "Matchmaker Quiz" },
  { href: "/memorial", label: "Memorial Wall" },
  { href: "/faq", label: "FAQ" },
  { href: "/dogs", label: "Dogs Hub" },
  { href: "/cats", label: "Cats Hub" },
];

export function SiteFooter() {
  const { locale, t, toggleLocale } = useLanguage();

  return (
    <footer className="cv-auto relative overflow-hidden border-t border-border/80 bg-muted/45 pb-28 md:pb-0">
      <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-10 sm:px-8 sm:pt-14">
        {/* Top Action Pills — modeled on Kuttawaala.com */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2.5 sm:mb-8 sm:justify-start">
          <Link
            href="/donate"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
          >
            <Heart className="size-4 fill-current" />
            Support the Paws
            <ArrowRight className="size-4" />
          </Link>
          <a
            href="tel:16358"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-600/10 px-4 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/15 dark:text-emerald-300"
          >
            <Phone className="size-3.5" />
            DLS Vet Helpline · 16358
          </a>
        </div>

        {/* Frosted Rounded-3xl Main Footer Card */}
        <div className="glass-tile rounded-3xl p-6 sm:p-8 md:p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-10">
            {/* Brand Column */}
            <div className="flex flex-col items-center space-y-3 text-center sm:items-start sm:text-left">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <div className="relative size-10 shrink-0 overflow-hidden rounded-xl border border-border bg-surface">
                  <Image
                    src="/pawnir-logo.png"
                    alt="PawNir logo"
                    fill
                    sizes="40px"
                    className="object-contain p-1 dark:hidden"
                  />
                  <Image
                    src="/pawnir-logo-dark.png"
                    alt="PawNir logo"
                    fill
                    sizes="40px"
                    className="hidden object-contain p-1 dark:block"
                  />
                </div>
                <div>
                  <p className="font-display text-lg font-bold leading-none tracking-tight">
                    {t.brand.name}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                    {t.brand.tagline}
                  </p>
                </div>
              </Link>

              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Non-Profit Animal Welfare Platform
              </p>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                Giving every street dog and cat in Bangladesh a chance at a warm lap, safe care, and
                a full bowl. Uniting Kuttawaala and Catwaala.
              </p>
            </div>

            {/* Quick Links & Care Resources — 2-cols side-by-side on mobile like Kuttawaala */}
            <div className="grid grid-cols-2 gap-6 md:col-span-2">
              <div>
                <h4 className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                  Quick Links
                </h4>
                <ul className="space-y-2">
                  {QUICK_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                  Care Resources
                </h4>
                <ul className="space-y-2">
                  {CARE_RESOURCES.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <a
                      href="https://www.petbhai.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-foreground transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
                    >
                      PetBhai Store <ArrowUpRight className="size-3.5" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Connect Column */}
            <div className="flex flex-col items-center space-y-4 sm:items-start">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Connect
              </h4>

              <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                <a
                  href="https://www.facebook.com/kuttawaalaa/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PawNir & Kuttawaala on Facebook"
                  className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white"
                >
                  <Facebook className="size-4" />
                </a>
                <a
                  href="https://www.instagram.com/kutta_waala"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PawNir & Kuttawaala on Instagram"
                  className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:border-transparent hover:bg-gradient-to-br hover:from-purple-500 hover:to-pink-500 hover:text-white"
                >
                  <Instagram className="size-4" />
                </a>
                <a
                  href="https://www.youtube.com/@kuttawaala"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PawNir & Kuttawaala on YouTube"
                  className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white"
                >
                  <Youtube className="size-4" />
                </a>
                <a
                  href="https://www.tiktok.com/@kuttawaala"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PawNir & Kuttawaala on TikTok"
                  className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
                  </svg>
                </a>
              </div>

              <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground sm:items-start">
                <Link
                  href="/community"
                  className="inline-flex items-center gap-2 font-medium transition-colors hover:text-foreground"
                >
                  <Facebook className="size-4 text-emerald-600 dark:text-emerald-400" />
                  Join our Community
                </Link>
                <a
                  href="mailto:contact@pawnir.com"
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <Mail className="size-4 text-emerald-600 dark:text-emerald-400" />
                  contact@pawnir.com
                </a>
                <button
                  type="button"
                  onClick={toggleLocale}
                  className="pt-1 text-xs font-semibold text-foreground/80 underline-offset-2 transition-colors hover:text-foreground hover:underline"
                >
                  {locale === "en" ? "বাংলায় দেখুন" : "Switch to English"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Copyright */}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          © 2020–{new Date().getFullYear()} PawNir · Uniting Kuttawaala &amp; Catwaala. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
