"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Moon, Phone, Sun } from "lucide-react";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useLanguage } from "@/contexts/LanguageContext";

const emptySubscribe = () => () => {};

const NAV_LINKS = [
  { href: "/vets", label: "Vets" },
  { href: "/adopt", label: "Adopt" },
  { href: "/lost-found", label: "Lost & Found" },
  { href: "/dogs", label: "Dogs" },
  { href: "/cats", label: "Cats" },
  { href: "/guides", label: "Guides" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { locale, t, toggleLocale } = useLanguage();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative size-9 shrink-0 overflow-hidden rounded-xl border border-border bg-surface">
            <Image
              src="/pawnir-logo.png"
              alt="PawNir logo"
              fill
              sizes="36px"
              className="object-contain p-1 dark:hidden"
              priority
            />
            <Image
              src="/pawnir-logo-dark.png"
              alt="PawNir logo"
              fill
              sizes="36px"
              className="hidden object-contain p-1 dark:block"
              priority
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold leading-none tracking-tight">
              {t.brand.name}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-medium text-muted-foreground">
              {t.brand.tagline}
            </p>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 text-sm font-medium text-muted-foreground md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "font-semibold text-foreground"
                    : "transition-colors hover:text-foreground"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <GlassButtonGroup aria-label="Language, theme and helpline" className="shrink-0">
          <GlassButtonGroupItem
            aria-label="Toggle language between English and Bengali"
            onClick={toggleLocale}
            className="min-h-10 px-2.5 text-xs font-semibold sm:min-h-9"
          >
            {locale === "en" ? "BN" : "EN"}
          </GlassButtonGroupItem>
          <GlassButtonGroupItem
            aria-label="Toggle color theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="min-h-10 min-w-10 sm:min-h-9 sm:min-w-9"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </GlassButtonGroupItem>
          <GlassButtonGroupItem
            aria-label="Copy DLS national veterinary helpline 16358"
            onClick={() => {
              if (typeof navigator !== "undefined" && navigator.clipboard) {
                void navigator.clipboard.writeText("16358");
              }
              toast.success(t.brand.helplineCopied, {
                description: t.brand.helplineDesc,
              });
            }}
            className="min-h-10 min-w-10 sm:min-h-9 sm:px-3"
          >
            <Phone className="size-4" />
            <span className="hidden sm:inline">16358</span>
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>
    </header>
  );
}
