"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { LogIn, Moon, Phone, Sun } from "lucide-react";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const emptySubscribe = () => () => {};

const NAV_LINKS = [
  { href: "/vets", label: "Vets" },
  { href: "/adopt", label: "Adopt" },
  { href: "/fosters", label: "Fosters" },
  { href: "/report", label: "Report" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/community", label: "Community" },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "P";
}

export function SiteHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { locale, t, toggleLocale } = useLanguage();
  const { user, profile } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/75 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-8 sm:py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div className="relative size-9 shrink-0 overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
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
            <p className="truncate font-display text-sm font-bold leading-none tracking-tight sm:text-base">
              {t.brand.name}
            </p>
            <p className="mt-0.5 hidden truncate text-[11px] font-medium text-muted-foreground sm:block">
              {t.brand.tagline}
            </p>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 text-sm font-medium text-muted-foreground lg:flex"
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

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <GlassButtonGroup aria-label="Language, theme and helpline" className="shrink-0">
            <GlassButtonGroupItem
              aria-label="Toggle language between English and Bengali"
              onClick={toggleLocale}
              className="min-h-10 px-2 text-xs font-semibold sm:min-h-9 sm:px-2.5"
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
              className="hidden min-h-10 min-w-10 sm:inline-flex sm:min-h-9 sm:px-3"
            >
              <Phone className="size-4" />
              <span className="hidden md:inline">16358</span>
            </GlassButtonGroupItem>
          </GlassButtonGroup>

          {user ? (
            <Link
              href="/dashboard"
              aria-label="Open your PawNir dashboard"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-600/10 pl-1.5 pr-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/15 sm:min-h-9 dark:text-emerald-300"
            >
              {profile.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  className="size-7 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex size-7 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-bold text-white">
                  {getInitials(profile.displayName)}
                </span>
              )}
              <span className="hidden max-w-20 truncate sm:inline">
                {profile.displayName.split(" ")[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface/90 px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-9 sm:px-3.5"
            >
              <LogIn className="size-3.5" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
