"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { COMMUNITY_BRIDGES } from "@/data/animals";

export function SiteFooter() {
  const { locale, t, toggleLocale } = useLanguage();

  return (
    <footer className="border-t border-border/80 bg-surface pb-28 md:pb-0">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative size-9 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                <Image
                  src="/pawnir-logo.png"
                  alt="PawNir logo"
                  fill
                  sizes="36px"
                  className="object-contain p-1 dark:hidden"
                />
                <Image
                  src="/pawnir-logo-dark.png"
                  alt="PawNir logo"
                  fill
                  sizes="36px"
                  className="hidden object-contain p-1 dark:block"
                />
              </div>
              <div>
                <p className="font-display text-base font-bold leading-none tracking-tight">
                  {t.brand.name}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                  {t.brand.tagline}
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Bangladesh&apos;s unified animal safety, veterinary directory, rescue, and free
              adoption network—uniting Kuttawaala and Catwaala under one roof.
            </p>

            <a
              href="tel:16358"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-600/10 px-3.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/15 dark:text-emerald-300"
            >
              <Phone className="size-3.5" />
              DLS National Vet Helpline · 16358
            </a>
          </div>

          {/* Platform Column */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground">
              Platform
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/vets" className="transition-colors hover:text-foreground">
                  64-District Vet Directory
                </Link>
              </li>
              <li>
                <Link href="/adopt" className="transition-colors hover:text-foreground">
                  Adopt a Dog or Cat
                </Link>
              </li>
              <li>
                <Link href="/lost-found" className="transition-colors hover:text-foreground">
                  Lost &amp; Found Alerts
                </Link>
              </li>
              <li>
                <Link href="/donors" className="transition-colors hover:text-foreground">
                  Blood Donor Registry
                </Link>
              </li>
              <li>
                <Link href="/fosters" className="transition-colors hover:text-foreground">
                  Foster &amp; Shelter Network
                </Link>
              </li>
              <li>
                <Link href="/report" className="transition-colors hover:text-foreground">
                  Report an Emergency
                </Link>
              </li>
            </ul>
          </div>

          {/* Communities & Resources Column */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground">
              Communities &amp; Care
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/community" className="transition-colors hover:text-foreground">
                  Community Hub
                </Link>
              </li>
              <li>
                <Link href="/resources" className="transition-colors hover:text-foreground">
                  Care Library
                </Link>
              </li>
              <li>
                <Link href="/quiz" className="transition-colors hover:text-foreground">
                  Matchmaker Quiz
                </Link>
              </li>
              <li>
                <Link href="/memorial" className="transition-colors hover:text-foreground">
                  Memorial Wall
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition-colors hover:text-foreground">
                  FAQ &amp; Help
                </Link>
              </li>
              <li>
                <Link href="/volunteer" className="transition-colors hover:text-foreground">
                  Volunteer &amp; Squad
                </Link>
              </li>
              <li>
                <Link href="/donate" className="transition-colors hover:text-foreground">
                  Support Rescue Funds
                </Link>
              </li>
            </ul>
          </div>

          {/* Ecosystem & Partner Column */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground">
              Partner
            </p>
            <div className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <a
                href="https://www.petbhai.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-foreground hover:text-emerald-700 dark:hover:text-emerald-400"
              >
                PetBhai.com <ArrowUpRight className="size-3.5" />
              </a>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Official external store partner for pet food, litter, and essentials in Bangladesh.
              </p>
              <div className="flex flex-col gap-1.5 pt-2 text-xs">
                <a
                  href={COMMUNITY_BRIDGES.dogs.groupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  Dog FB Group (17K+) <ArrowUpRight className="size-3" />
                </a>
                <a
                  href={COMMUNITY_BRIDGES.cats.pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  Cat FB Community (450K+) <ArrowUpRight className="size-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={toggleLocale}
              className="font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {locale === "en" ? "বাংলায় দেখুন" : "Switch to English"}
            </button>
            <span aria-hidden="true">·</span>
            <span>All 64 Districts of Bangladesh</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
