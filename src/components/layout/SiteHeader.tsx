"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, LogIn, Moon, Phone, Sun } from "lucide-react";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const emptySubscribe = () => () => {};

const NAV_LINKS: Array<{ href: string; label: string; external?: boolean }> = [
  { href: "/", label: "Home" },
  { href: "/adopt", label: "Adopt" },
  { href: "/vets", label: "Vets" },
  { href: "/fosters", label: "Fosters" },
  { href: "/report", label: "Report" },
  { href: "/community", label: "Community" },
  { href: "https://www.petbhai.com", label: "PetBhai", external: true },
];

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "P"
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { locale, t, toggleLocale } = useLanguage();
  const { user, profile } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const diff = currentScrollY - lastScrollY.current;
        if (currentScrollY <= 40) {
          setNavVisible(true);
        } else if (diff > 12 && currentScrollY > 80) {
          setNavVisible(false);
        } else if (diff < -8) {
          setNavVisible(true);
        }
        lastScrollY.current = currentScrollY;
        ticking = false;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="pointer-events-none sticky top-0 z-40 px-2.5 pt-2.5 sm:px-6 sm:pt-3 print:hidden">
      <header
        className={`pointer-events-auto mx-auto w-full max-w-6xl rounded-full border border-border/80 bg-background/85 shadow-[0_6px_24px_rgba(0,0,0,0.06)] backdrop-blur-xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.35)] ${
          navVisible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-[130%] opacity-0"
        }`}
      >
        <div className="flex w-full items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-4 sm:px-5 sm:py-2.5">
          <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
            <div className="relative size-8 shrink-0 overflow-hidden rounded-full border border-border bg-surface shadow-xs sm:size-9">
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
              <p className="mt-0.5 hidden truncate text-[10px] font-medium text-muted-foreground sm:block">
                {t.brand.tagline}
              </p>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 text-xs font-medium lg:flex xl:gap-1 xl:text-sm"
          >
            {NAV_LINKS.map((item) => {
              const active =
                !item.external &&
                (pathname === item.href ||
                  (item.href !== "/" && pathname?.startsWith(`${item.href}/`)));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  {...(item.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-1.5 transition-colors xl:px-3 ${
                    active
                      ? "bg-emerald-600/12 font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  {item.label}
                  {item.external && <ArrowUpRight className="size-3 opacity-70" />}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <GlassButtonGroup aria-label="Language, theme and helpline" className="shrink-0">
              <GlassButtonGroupItem
                aria-label="Toggle language between English and Bengali"
                onClick={toggleLocale}
                className="min-h-9 px-2 text-xs font-semibold sm:px-2.5"
              >
                {locale === "en" ? "BN" : "EN"}
              </GlassButtonGroupItem>
              <GlassButtonGroupItem
                aria-label="Toggle color theme"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                className="min-h-9 min-w-9"
              >
                {mounted && resolvedTheme === "dark" ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                )}
              </GlassButtonGroupItem>
              <span className="hidden sm:inline-flex">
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
                  className="min-h-9 min-w-9 sm:px-2.5"
                >
                  <Phone className="size-4" />
                  <span className="hidden xl:inline">16358</span>
                </GlassButtonGroupItem>
              </span>
            </GlassButtonGroup>

            {user ? (
              <Link
                href="/dashboard"
                aria-label="Open your PawNir dashboard"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-600/10 pl-1 pr-2.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/15 dark:text-emerald-300"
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
                <span className="hidden max-w-16 truncate sm:inline">
                  {profile.displayName.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-surface/90 px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:gap-1.5 sm:px-3"
              >
                <LogIn className="size-3.5" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </header>
    </div>
  );
}
