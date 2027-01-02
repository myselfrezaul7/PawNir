"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Cat,
  ChevronRight,
  Dog,
  Droplets,
  Globe,
  Heart,
  HeartHandshake,
  Home as HomeIcon,
  Info,
  Menu,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassTabs,
} from "@/components/liquid-glass";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { GlassTabBar, type GlassTabBarItem } from "@/components/liquid-glass/glass-tab-bar";
import { toast } from "@/components/liquid-glass/glass-toast";
import { openGlobalSearch } from "@/components/shared/GlobalSearchModal";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

type MobileNavTab = "home" | "vets" | "adopt" | "report" | "more";
type MoreGroup = "rescue" | "learn" | "join";

const emptySubscribe = () => () => {};

interface MobileMenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  note: string;
  external?: boolean;
}

const TAB_BAR_STYLE = {
  "--tab-bar-accent": "var(--ring)",
  bottom: "calc(0.75rem + env(safe-area-inset-bottom))",
} as CSSProperties;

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

export function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { locale, t, toggleLocale } = useLanguage();
  const { user, profile, isAdmin } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<MoreGroup>("rescue");

  const isDark = mounted && resolvedTheme === "dark";

  const currentTab: MobileNavTab =
    pathname === "/"
      ? "home"
      : pathname?.startsWith("/vets")
        ? "vets"
        : pathname?.includes("/adopt")
          ? "adopt"
          : pathname?.includes("/report")
            ? "report"
            : "more";

  const groupedItems: Record<MoreGroup, MobileMenuItem[]> = {
    rescue: [
      {
        href: "/fosters",
        label: t.mobileNav.fostersShelters,
        icon: HomeIcon,
        note: t.mobileNav.fostersNote,
      },
      {
        href: "/donors",
        label: t.mobileNav.bloodDonors,
        icon: Droplets,
        note: t.mobileNav.bloodDonorsNote,
      },
      {
        href: "/lost-found",
        label: t.mobileNav.lostFound,
        icon: AlertTriangle,
        note: t.mobileNav.lostFoundNote,
      },
      {
        href: "/dogs",
        label: t.mobileNav.dogsHub,
        icon: Dog,
        note: t.mobileNav.dogsHubNote,
      },
      {
        href: "/cats",
        label: t.mobileNav.catsHub,
        icon: Cat,
        note: t.mobileNav.catsHubNote,
      },
    ],
    learn: [
      {
        href: "/resources",
        label: t.mobileNav.careLibrary,
        icon: BookOpen,
        note: t.mobileNav.careLibraryNote,
      },
      {
        href: "/quiz",
        label: t.mobileNav.matchmaker,
        icon: Info,
        note: t.mobileNav.matchmakerNote,
      },
      {
        href: "/community",
        label: t.mobileNav.communityHub,
        icon: HeartHandshake,
        note: t.mobileNav.communityHubNote,
      },
      {
        href: "/memorial",
        label: t.mobileNav.memorial,
        icon: Heart,
        note: t.mobileNav.memorialNote,
      },
      {
        href: "/faq",
        label: t.mobileNav.faq,
        icon: Info,
        note: t.mobileNav.faqNote,
      },
    ],
    join: [
      {
        href: "/volunteer",
        label: t.mobileNav.volunteer,
        icon: HeartHandshake,
        note: t.mobileNav.volunteerNote,
      },
      {
        href: "/donate",
        label: t.mobileNav.supportFunds,
        icon: Heart,
        note: t.mobileNav.supportFundsNote,
      },
      {
        href: "https://www.petbhai.com",
        label: "PetBhai Shop",
        icon: ShoppingBag,
        note: t.mobileNav.petbhaiNote,
        external: true,
      },
      {
        href: "/about",
        label: t.mobileNav.aboutContact,
        icon: Info,
        note: t.mobileNav.aboutContactNote,
      },
    ],
  };

  const navItems: GlassTabBarItem<MobileNavTab>[] = [
    { value: "home", label: t.nav.home, icon: <HomeIcon className="size-5" /> },
    { value: "vets", label: t.nav.vets, icon: <Stethoscope className="size-5" /> },
    { value: "adopt", label: t.nav.adopt, icon: <HeartHandshake className="size-5" /> },
    { value: "report", label: t.nav.report, icon: <AlertTriangle className="size-5" /> },
    { value: "more", label: t.nav.more, icon: <Menu className="size-5" /> },
  ];

  const handleTabChange = (next: MobileNavTab) => {
    if (next === "more") {
      setMenuOpen(true);
      return;
    }
    if (next === "home") {
      router.push("/");
      return;
    }
    if (next === "vets") {
      router.push("/vets");
      return;
    }
    if (next === "adopt") {
      router.push("/adopt");
      return;
    }
    if (next === "report") {
      router.push("/report");
    }
  };

  const visibleEntries = groupedItems[activeGroup];

  return (
    <>
      {/* Kuttawaala-style floating bottom dock powered verbatim by onemorethink.dev GlassTabBar */}
      <div className="fixed left-3 right-3 z-50 mx-auto max-w-md md:hidden" style={TAB_BAR_STYLE}>
        <GlassTabBar<MobileNavTab>
          aria-label="Mobile navigation"
          items={navItems}
          value={menuOpen ? "more" : currentTab}
          onValueChange={handleTabChange}
          surface="hybrid"
          lens="frosted"
          blur={14}
          className="w-full"
        />
      </div>

      {/* Redesigned Liquid Glass "More" navigation sheet — GlassTabs, optical rows, Switch & GlassButtonGroup */}
      <GlassDialog open={menuOpen} onOpenChange={setMenuOpen}>
        <GlassDialogContent tint={0.84} className="max-h-[86dvh] max-w-sm gap-2.5 rounded-[28px] p-4 sm:p-5">
          {/* Header with quick global Search trigger */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <GlassDialogTitle className="leading-snug">{t.brand.name}</GlassDialogTitle>
              <GlassDialogDescription className="leading-snug">{t.brand.tagline}</GlassDialogDescription>
            </div>
            <button
              type="button"
              aria-label={t.mobileNav.searchQuick}
              onClick={() => {
                setMenuOpen(false);
                openGlobalSearch();
              }}
              className="glass-tile inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-transform active:scale-95"
            >
              <Search className="size-4" />
            </button>
          </div>

          <div className="scrollbar-none max-h-[67dvh] min-h-0 space-y-2.5 overflow-y-auto overflow-x-hidden overscroll-contain px-0.5 pb-1">
            {/* Pinned Account (+ conditional Admin) optical cards */}
            <div className="space-y-2">
              <Link
                href={user ? "/dashboard" : "/login"}
                onClick={() => setMenuOpen(false)}
                className="glass-tile flex min-h-13 items-center gap-3 rounded-[20px] px-3.5 py-2 transition-transform active:scale-[0.99]"
              >
                {user && profile.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.photoURL}
                    alt={profile.displayName}
                    className="size-9 shrink-0 rounded-full object-cover ring-1 ring-emerald-500/30"
                  />
                ) : (
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                    {user ? getInitials(profile.displayName) : <User className="size-4" />}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold text-foreground">
                    {user ? profile.displayName || t.mobileNav.account : t.mobileNav.account}
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {user
                      ? `${profile.points} ${t.mobileNav.ptsSuffix}`
                      : t.mobileNav.signInHint}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center gap-3 rounded-[18px] border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 transition-colors hover:bg-amber-500/15"
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-zinc-950">
                    <ShieldCheck className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-foreground">
                      {t.dashboardUI.adminShortcut}
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {t.dashboardUI.adminShortcutSub}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              )}
            </div>

            {/* Segmented GlassTabs replacing cramped <details> accordions */}
            <GlassTabs<MoreGroup>
              aria-label="Navigation categories"
              size="sm"
              surface="hybrid"
              value={activeGroup}
              onValueChange={setActiveGroup}
              className="w-full [&_[role=radio]]:flex-1 [&_[role=radio]]:justify-center"
              options={[
                { value: "rescue", label: t.mobileNav.rescueTab },
                { value: "learn", label: t.mobileNav.learnTab },
                { value: "join", label: t.mobileNav.joinTab },
              ]}
            />

            {/* Single unified optical list container for the active category */}
            <div className="glass-tile divide-y divide-border/50 overflow-hidden rounded-[22px]">
              {visibleEntries.map((entry) => {
                const Icon = entry.icon;
                const rowClass =
                  "flex min-h-[48px] w-full min-w-0 items-center gap-3 px-3.5 py-2 text-left transition-colors hover:bg-black/[0.03] active:bg-black/[0.06] dark:hover:bg-white/[0.04] dark:active:bg-white/[0.08]";
                const content = (
                  <>
                    <span className="inline-flex size-8.5 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.06] text-foreground dark:bg-white/[0.08]">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold leading-tight text-foreground">
                        {entry.label}
                      </span>
                      <span className="block truncate text-[11px] leading-tight text-muted-foreground">
                        {entry.note}
                      </span>
                    </span>
                    {entry.external ? (
                      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    )}
                  </>
                );

                return entry.external ? (
                  <a
                    key={entry.href}
                    href={entry.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className={rowClass}
                  >
                    {content}
                  </a>
                ) : (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    onClick={() => setMenuOpen(false)}
                    className={rowClass}
                  >
                    {content}
                  </Link>
                );
              })}
            </div>

            {/* Tactile Liquid Glass Appearance Switch (unclipped so WebGL2 lens breathes) */}
            <div className="glass-tile flex min-h-12 items-center gap-3 rounded-[20px] px-3.5 py-2">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.06] text-foreground dark:bg-white/[0.08]">
                {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </span>
              <div className="min-w-0 flex-1 [&>div]:flex [&>div]:w-full [&>div]:items-center [&>div]:justify-between">
                <Switch
                  size="sm"
                  color="#059669"
                  theme={isDark ? "dark" : "light"}
                  checked={isDark}
                  onChange={(checked) => setTheme(checked ? "dark" : "light")}
                  label={t.mobileNav.darkMode}
                  labelSide="left"
                />
              </div>
            </div>

            {/* Unified GlassButtonGroup for Language & DLS 16358 */}
            <GlassButtonGroup
              size="md"
              tempo="quick"
              material="tinted"
              aria-label="Language and veterinary helpline"
              className="w-full bg-white/88 text-neutral-900 dark:bg-zinc-900/88 dark:text-white"
            >
              <GlassButtonGroupItem
                onClick={toggleLocale}
                aria-label="Toggle interface language between English and Bengali"
                className="flex-1 justify-center gap-1.5 text-xs font-semibold focus-visible:outline-none"
              >
                <Globe className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                <span className={locale === "en" ? "font-bold text-neutral-900 dark:text-white" : "text-neutral-500 dark:text-zinc-400"}>
                  EN
                </span>
                <span aria-hidden="true" className="text-neutral-400 dark:text-zinc-500">
                  /
                </span>
                <span className={locale === "bn" ? "font-bold text-neutral-900 dark:text-white" : "text-neutral-500 dark:text-zinc-400"}>
                  বাংলা
                </span>
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    void navigator.clipboard.writeText("16358");
                  }
                  toast.success(t.brand.helplineCopied, {
                    description: t.brand.helplineDesc,
                  });
                }}
                aria-label="Copy DLS national veterinary helpline 16358"
                className="flex-1 justify-center gap-1.5 text-xs font-semibold focus-visible:outline-none"
              >
                <Phone className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{t.mobileNav.helplineShort}</span>
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          </div>

          <GlassDialogFooter className="mt-3">
            <GlassDialogClose className="w-full">{t.mobileNav.close}</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  );
}
