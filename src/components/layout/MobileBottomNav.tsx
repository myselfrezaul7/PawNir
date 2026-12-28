"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import {
  AlertTriangle,
  BookOpen,
  Cat,
  Dog,
  Globe,
  HeartHandshake,
  Home as HomeIcon,
  Info,
  LogIn,
  Mail,
  Menu,
  ShoppingBag,
  Stethoscope,
  User,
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

const TAB_BAR_STYLE = {
  "--tab-bar-accent": "var(--ring)",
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

  const menuLinks = [
    user
      ? { href: "/dashboard", label: profile.displayName || "Dashboard", icon: User, note: `${profile.points} impact pts · View profile` }
      : { href: "/login", label: "Login with Google", icon: LogIn, note: "Sync favorites, reports & badges" },
    { href: "/adopt", label: "Adopt a Pet", icon: HeartHandshake, note: "Dogs & cats across Bangladesh" },
    { href: "/lost-found", label: "Lost & Found SOS", icon: AlertTriangle, note: "Nearby missing & found alerts" },
    { href: "/donors", label: "Blood Donors", icon: HeartHandshake, note: "Private DEA 1.1 & A/B/AB matching" },
    { href: "/fosters", label: "Fosters & Shelters", icon: HomeIcon, note: "52+ Google Maps listings across 8 divisions" },
    { href: "/memorial", label: "Rainbow Bridge", icon: BookOpen, note: "Tributes & sky lanterns" },
    { href: "/dogs", label: "Dogs Hub", icon: Dog, note: "Rescues, Happy Tails & 17K+ group" },
    { href: "/cats", label: "Cats Hub", icon: Cat, note: "Rescues, Happy Tails & 450K+ group" },
    { href: "/resources", label: "Care Library", icon: BookOpen, note: "6 dog & cat care guides" },
    { href: "/quiz", label: "Matchmaker Quiz", icon: Info, note: "Find your ideal companion" },
    { href: "/faq", label: "FAQ & Help", icon: Info, note: "Common rescue & adoption answers" },
    { href: "/community", label: "Community Hub", icon: Info, note: "Kuttawaala & Catwaala groups" },
    { href: "/volunteer", label: "Be a Volunteer", icon: HeartHandshake, note: "Join the Rescue Squad" },
    { href: "/donate", label: "Support Funds", icon: HeartHandshake, note: "Transparent rescue pledges" },
    { href: "/dashboard", label: "Dashboard", icon: User, note: "Your saved PawNir activity" },
    { href: "/about", label: "About PawNir", icon: Info, note: "Our unified mission" },
    { href: "/contact", label: "Contact", icon: Mail, note: "DLS 16358 & inquiries" },
  ];

  return (
    <>
      {/* Kuttawaala-style floating bottom dock powered verbatim by onemorethink.dev GlassTabBar */}
      <div
        className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-md md:hidden"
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

      {/* Liquid Glass "More" navigation sheet */}
      <GlassDialog open={menuOpen} onOpenChange={setMenuOpen}>
        <GlassDialogContent className="max-w-sm">
          <GlassDialogTitle>{t.brand.name}</GlassDialogTitle>
          <GlassDialogDescription>{t.brand.tagline}</GlassDialogDescription>

          <div className="mt-3 max-h-[55vh] min-h-0 space-y-1.5 overflow-y-auto pr-1">
            {menuLinks.map((entry) => {
              const Icon = entry.icon;
              return (
                <Link
                  key={entry.href}
                  href={entry.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/80"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{entry.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{entry.note}</p>
                  </div>
                </Link>
              );
            })}

            <a
              href="https://www.petbhai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/80"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-600/15 text-amber-800 dark:text-amber-300">
                <ShoppingBag className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{t.nav.shop}</p>
                <p className="truncate text-xs text-muted-foreground">Official store partner</p>
              </div>
            </a>

            <button
              type="button"
              onClick={toggleLocale}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/80"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                <Globe className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  Language: {locale === "en" ? "English → বাংলা" : "বাংলা → English"}
                </p>
                <p className="truncate text-xs text-muted-foreground">Switch interface language</p>
              </div>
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
