"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import {
  AlertTriangle,
  BookOpen,
  Cat,
  ChevronDown,
  ChevronRight,
  Dog,
  Droplets,
  Globe,
  Heart,
  HeartHandshake,
  Home as HomeIcon,
  Info,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  User,
  type LucideIcon,
} from "lucide-react";
import { GlassTabBar, type GlassTabBarItem } from "@/components/liquid-glass/glass-tab-bar";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

type MobileNavTab = "home" | "vets" | "adopt" | "report" | "more";

interface MobileMenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  note: string;
  external?: boolean;
}

interface MobileMenuSection {
  id: string;
  title: string;
  items: MobileMenuItem[];
}

const TAB_BAR_STYLE = {
  "--tab-bar-accent": "var(--ring)",
  bottom: "calc(0.75rem + env(safe-area-inset-bottom))",
} as CSSProperties;

export function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t, toggleLocale } = useLanguage();
  const { user, profile, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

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

  const menuSections: MobileMenuSection[] = [
    {
      id: "rescue-care",
      title: t.mobileNav.rescueCare,
      items: [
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
    },
    {
      id: "learn-community",
      title: t.mobileNav.learnCommunity,
      items: [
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
    },
    {
      id: "get-involved",
      title: t.mobileNav.getInvolved,
      items: [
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
          label: "PetBhai Shop ↗",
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
    },
  ];

  const items: GlassTabBarItem<MobileNavTab>[] = [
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

  return (
    <>
      {/* Kuttawaala-style floating bottom dock powered verbatim by onemorethink.dev GlassTabBar */}
      <div
        className="fixed left-3 right-3 z-50 mx-auto max-w-md md:hidden"
        style={TAB_BAR_STYLE}
      >
        <GlassTabBar<MobileNavTab>
          aria-label="Mobile navigation"
          items={items}
          value={menuOpen ? "more" : currentTab}
          onValueChange={handleTabChange}
          surface="hybrid"
          lens="frosted"
          blur={14}
          className="w-full"
        />
      </div>

      {/* Liquid Glass "More" navigation sheet — pinned Account + 3 collapsible groups */}
      <GlassDialog open={menuOpen} onOpenChange={setMenuOpen}>
        <GlassDialogContent className="max-w-sm">
          <GlassDialogTitle>{t.brand.name}</GlassDialogTitle>
          <GlassDialogDescription>{t.brand.tagline}</GlassDialogDescription>

          <div className="mt-3 max-h-[62vh] min-h-0 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {/* Pinned Account row */}
            <Link
              href={user ? "/dashboard" : "/login"}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-12 items-center gap-3 rounded-2xl border border-emerald-600/25 bg-emerald-600/8 px-3 py-2 transition-colors hover:bg-emerald-600/12"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <User className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-foreground">
                  {t.mobileNav.account}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {user
                    ? `${profile.displayName || "Animal Friend"} · ${profile.points} ${t.mobileNav.ptsSuffix}`
                    : t.mobileNav.signInHint}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 transition-colors hover:bg-amber-500/15"
              >
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-zinc-950">
                  <ShieldCheck className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold text-foreground">
                    Admin Console
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    Queues, moderation &amp; CSV exports
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            )}

            {/* Collapsible category groups */}
            {menuSections.map((section) => (
              <details
                key={section.id}
                className="group rounded-2xl border border-border/70 bg-background/55"
              >
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-3 text-left text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:bg-muted/70 [&::-webkit-details-marker]:hidden">
                  <span>{section.title}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold normal-case tracking-normal text-muted-foreground">
                      {section.items.length}
                    </span>
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                  </span>
                </summary>

                <div className="space-y-0.5 border-t border-border/60 p-1.5">
                  {section.items.map((entry) => {
                    const Icon = entry.icon;
                    const rowClass =
                      "flex min-h-12 w-full min-w-0 items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-muted/70";
                    const content = (
                      <>
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold text-foreground">
                            {entry.label}
                          </span>
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {entry.note}
                          </span>
                        </span>
                        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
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
              </details>
            ))}

            {/* Tidy language toggle */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Toggle interface language between English and Bengali"
              aria-pressed={locale === "bn"}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-border/70 bg-background/55 px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/70"
            >
              <Globe className="size-4 text-emerald-600 dark:text-emerald-400" />
              <span className={locale === "en" ? "font-bold text-foreground" : ""}>English</span>
              <span aria-hidden="true">/</span>
              <span className={locale === "bn" ? "font-bold text-foreground" : ""}>বাংলা</span>
            </button>
          </div>

          <GlassDialogFooter>
            <GlassDialogClose className="w-full">{t.mobileNav.close}</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  );
}
