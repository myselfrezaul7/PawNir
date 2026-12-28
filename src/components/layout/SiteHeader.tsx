"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, LogIn, Moon, Phone, Sun } from "lucide-react";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const emptySubscribe = () => () => {};

const NAV_KEYS: Array<{
  href: string;
  key: "home" | "adopt" | "vets" | "fosters" | "report" | "community" | "petbhai";
  external?: boolean;
}> = [
  { href: "/", key: "home" },
  { href: "/adopt", key: "adopt" },
  { href: "/vets", key: "vets" },
  { href: "/fosters", key: "fosters" },
  { href: "/report", key: "report" },
  { href: "/community", key: "community" },
  { href: "https://www.petbhai.com", key: "petbhai", external: true },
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
            <div className="relative size-9 shrink-0 overflow-hidden rounded-xl bg-[#09090b] shadow-xs ring-1 ring-border sm:size-10">
              <Image
                src="/pawnir-logo.webp"
                alt="PawNir logo"
                fill
                sizes="40px"
                className="object-contain p-1"
                priority
              />
            </div>
            <p className="truncate font-display text-sm font-bold leading-none tracking-tight sm:text-base">
              {t.brand.name}
            </p>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 text-xs font-medium lg:flex xl:gap-1 xl:text-sm"
          >
            {NAV_KEYS.map((item) => {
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
                  {t.header[item.key]}
                  {item.external && <ArrowUpRight className="size-3 opacity-70" />}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label="Language, theme and helpline"
              className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-border/80 bg-surface/90 p-1 text-foreground shadow-xs"
            >
              <button
                type="button"
                aria-label="Toggle language between English and Bengali"
                onClick={toggleLocale}
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full px-2 text-xs font-semibold transition-colors hover:bg-muted active:scale-95 sm:px-2.5"
              >
                {locale === "en" ? "BN" : "EN"}
              </button>
              <button
                type="button"
                aria-label="Toggle color theme"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full transition-colors hover:bg-muted active:scale-95"
              >
                {mounted && resolvedTheme === "dark" ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                )}
              </button>
              <span className="hidden sm:inline-flex">
                <button
                  type="button"
                  aria-label="Copy DLS national veterinary helpline 16358"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      void navigator.clipboard.writeText("16358");
                    }
                    toast.success(t.brand.helplineCopied, {
                      description: t.brand.helplineDesc,
                    });
                  }}
                  className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold transition-colors hover:bg-muted active:scale-95 sm:px-2.5"
                >
                  <Phone className="size-4" />
                  <span className="hidden xl:inline">16358</span>
                </button>
              </span>
            </div>

            {user ? (
              <Link
                href="/dashboard"
                aria-label={t.header.dashboardAria}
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
                <span>{t.header.login}</span>
              </Link>
            )}
          </div>
        </div>
      </header>
    </div>
  );
}
