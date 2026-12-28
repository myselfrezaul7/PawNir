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

const MENU_SECTIONS: MobileMenuSection[] = [
  {
    id: "rescue-care",
    title: "Rescue & Care",
    items: [
      {
        href: "/fosters",
        label: "Fosters & Shelters 62",
        icon: HomeIcon,
        note: "62 listings across 8 divisions",
      },
      {
        href: "/donors",
        label: "Blood Donors",
        icon: Droplets,
        note: "Private DEA 1.1 & A/B/AB matching",
      },
      {
        href: "/lost-found",
        label: "Lost & Found SOS",
        icon: AlertTriangle,
        note: "Nearby missing & found alerts",
      },
      {
        href: "/dogs",
        label: "Dogs Hub",
        icon: Dog,
        note: "Rescues, Happy Tails & 17K+ group",
      },
      {
        href: "/cats",
        label: "Cats Hub",
        icon: Cat,
        note: "Rescues, Happy Tails & 450K+ group",
      },
    ],
  },
  {
    id: "learn-community",
    title: "Learn & Community",
    items: [
      {
        href: "/resources",
        label: "Care Library",
        icon: BookOpen,
        note: "6 dog & cat care guides",
      },
      {
        href: "/quiz",
        label: "Matchmaker Quiz",
        icon: Info,
        note: "Find your ideal companion",
      },
      {
        href: "/community",
        label: "Community Hub",
        icon: HeartHandshake,
        note: "Kuttawaala & Catwaala groups",
      },
      {
        href: "/memorial",
        label: "Rainbow Bridge",
        icon: Heart,
        note: "Tributes & sky lanterns",
      },
      {
        href: "/faq",
        label: "FAQ",
        icon: Info,
        note: "Common rescue & adoption answers",
      },
    ],
  },
  {
    id: "get-involved",
    title: "Get Involved",
    items: [
      {
        href: "/volunteer",
        label: "Be a Volunteer",
        icon: HeartHandshake,
        note: "Join the Rescue Team",
      },
      {
        href: "/donate",
        label: "Support Funds",
        icon: Heart,
        note: "Transparent rescue pledges",
      },
      {
        href: "https://www.petbhai.com",
        label: "PetBhai Shop ↗",
        icon: ShoppingBag,
        note: "External partner store",
        external: true,
      },
      {
        href: "/about",
        label: "About & Contact",
        icon: Info,
        note: "Our mission, contact & DLS 16358",
      },
    ],
  },
];

const TAB_BAR_STYLE = {
  "--tab-bar-accent": "var(--ring)",
  bottom: "calc(0.75rem + env(safe-area-inset-bottom))",
} as CSSProperties;

export function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t, toggleLocale } = useLanguage();
  const { user, profile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const currentTab: MobileNavTab = pathname?.startsWith("/vets")
    ? "vets"
    : pathname?.includes("/adopt")
      ? "adopt"
      : pathname?.includes("/report")
        ? "report"
        : "home";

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
          <GlassDialogDescription>Bangladesh Animal Welfare Network</GlassDialogDescription>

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
                  Account
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {user
                    ? `${profile.displayName || "Animal Friend"} · ${profile.points} impact pts`
                    : "Sign in with Google or email"}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>

            {/* Collapsible category groups */}
            {MENU_SECTIONS.map((section) => (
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
            <GlassDialogClose className="w-full">Close</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  );
}
