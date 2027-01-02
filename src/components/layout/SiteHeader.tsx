"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { ArrowUpRight, LogIn, Moon, Phone, Search, Sun } from "lucide-react";
import { toast } from "@/components/liquid-glass/glass-toast";
import { openGlobalSearch } from "@/components/shared/GlobalSearchModal";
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

const CAPSULE_BTN =
  "inline-flex h-9 min-w-10 items-center justify-center rounded-full px-2.5 text-neutral-900 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-black/[0.06] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600/70 dark:text-white dark:hover:bg-white/[0.1]";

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
  const headerRef = useRef<HTMLElement | null>(null);
  const lastScrollY = useRef(0);
  const hiddenRef = useRef(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const el = headerRef.current;
        if (el) {
          const currentScrollY = window.scrollY;
          const diff = currentScrollY - lastScrollY.current;
          let nextHidden = hiddenRef.current;
          if (currentScrollY <= 40) {
            nextHidden = false;
          } else if (diff > 12 && currentScrollY > 80) {
            nextHidden = true;
          } else if (diff < -8) {
            nextHidden = false;
          }
          if (nextHidden !== hiddenRef.current) {
            hiddenRef.current = nextHidden;
            el.dataset.hidden = nextHidden ? "true" : "false";
          }
          lastScrollY.current = currentScrollY;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="pointer-events-none sticky top-0 z-40 px-2.5 pt-2.5 sm:px-6 sm:pt-3 print:hidden">
      <header
        ref={headerRef}
        data-hidden="false"
        className="pointer-events-auto mx-auto w-full max-w-6xl translate-y-0 rounded-full border border-black/[0.08] bg-white/82 opacity-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_28px_rgba(0,0,0,0.06)] backdrop-blur-xl backdrop-saturate-150 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-[hidden=true]:pointer-events-none data-[hidden=true]:-translate-y-[130%] data-[hidden=true]:opacity-0 dark:border-white/[0.12] dark:bg-[#242428]/78 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_10px_30px_rgba(0,0,0,0.45)]"
      >
        <div className="flex w-full items-center justify-between gap-2 px-2.5 py-2 sm:gap-4 sm:px-4 sm:py-2">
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

          <div className="flex shrink-0 items-center gap-2">
            {/* Zero-canvas optical capsule avoids nesting WebGL2 canvases inside a translating frosted header */}
            <div
              role="group"
              aria-label="Search, language, theme and helpline"
              className="inline-flex shrink-0 items-center rounded-full border border-black/[0.08] bg-white/75 p-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_10px_rgba(0,0,0,0.05)] dark:border-white/[0.12] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
            >
              <button
                type="button"
                aria-label={t.hero.searchLabel}
                title={t.search.button}
                onClick={openGlobalSearch}
                className={CAPSULE_BTN}
              >
                <Search className="size-4" />
              </button>
              <span
                aria-hidden="true"
                className="mx-0.5 h-5 w-px bg-black/[0.08] dark:bg-white/[0.14]"
              />
              <button
                type="button"
                aria-label="Toggle language between English and Bengali"
                onClick={toggleLocale}
                className={`${CAPSULE_BTN} text-xs font-semibold`}
              >
                {locale === "en" ? "BN" : "EN"}
              </button>
              <button
                type="button"
                aria-label="Toggle color theme"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                className={CAPSULE_BTN}
              >
                {mounted && resolvedTheme === "dark" ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                )}
              </button>
              <button
                type="button"
                aria-label="Copy DLS national veterinary helpline 16358"
                title="16358"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    void navigator.clipboard.writeText("16358");
                  }
                  toast.success(t.brand.helplineCopied, {
                    description: t.brand.helplineDesc,
                  });
                }}
                className={`${CAPSULE_BTN} max-sm:hidden`}
              >
                <Phone className="size-4" />
              </button>
            </div>

            {user ? (
              <Link
                href="/dashboard"
                aria-label={t.header.dashboardAria}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-600/10 pl-1.5 pr-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600/15 dark:text-emerald-300"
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
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface/90 px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:px-3.5"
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
