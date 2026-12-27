"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border/80 bg-surface pb-24 md:pb-0">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-8">
        <p>{t.footer.copyright}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/dogs" className="py-1 hover:text-foreground">
            Dogs
          </Link>
          <Link href="/cats" className="py-1 hover:text-foreground">
            Cats
          </Link>
          <Link href="/vets" className="py-1 hover:text-foreground">
            Vets
          </Link>
          <Link href="/guides" className="py-1 hover:text-foreground">
            Guides
          </Link>
          <Link href="/about" className="py-1 hover:text-foreground">
            About
          </Link>
          <Link href="/contact" className="py-1 hover:text-foreground">
            Contact
          </Link>
          <a
            href="https://www.petbhai.com"
            target="_blank"
            rel="noopener noreferrer"
            className="py-1 hover:text-foreground"
          >
            PetBhai Shop
          </a>
        </div>
      </div>
    </footer>
  );
}
