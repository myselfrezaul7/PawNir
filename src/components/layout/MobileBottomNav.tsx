"use client";

import { useState, type CSSProperties } from "react";
import {
  AlertTriangle,
  BookOpen,
  Droplets,
  Flame,
  Globe,
  HeartHandshake,
  HelpCircle,
  Home as HomeIcon,
  Menu,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Users,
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
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "@/components/liquid-glass/glass-toast";

type MobileNavTab = "home" | "vets" | "adopt" | "report" | "more";

const TAB_BAR_STYLE = {
  "--tab-bar-accent": "var(--ring)",
} as CSSProperties;

export function MobileBottomNav() {
  const { locale, t, toggleLocale } = useLanguage();
  const [activeTab, setActiveTab] = useState<MobileNavTab>("home");
  const [menuOpen, setMenuOpen] = useState(false);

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
    setActiveTab(next);
    if (next === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (next === "vets") {
      document.getElementById("pillars")?.scrollIntoView({ behavior: "smooth" });
      toast.info("64-District Vet Directory (145 clinics)", {
        description: "Full interactive finder & slot booking ships in Phase 3.",
      });
      return;
    }
    if (next === "adopt") {
      document.getElementById("pillars")?.scrollIntoView({ behavior: "smooth" });
      toast.info("Unified Dog & Cat Adoption Hub", {
        description: "Bridging 17K+ Kuttawaala & 450K+ Catwaala members.",
      });
      return;
    }
    if (next === "report") {
      toast.info("Emergency Rescue & DLS 16358", {
        description: "Full 4-step report wizard ships in Phase 4.",
      });
    }
  };

  const menuLinks = [
    { label: t.nav.donors, icon: Droplets, note: "Cat A/B/AB · Dog DEA 1.1" },
    { label: t.nav.fosters, icon: HomeIcon, note: "Verified recovery homes" },
    { label: t.nav.memorial, icon: Flame, note: "Rainbow Bridge Wall" },
    { label: t.nav.guides, icon: BookOpen, note: "6 dog & cat care guides" },
    { label: t.nav.faq, icon: HelpCircle, note: "Adoption & safety FAQ" },
    { label: t.nav.quiz, icon: Sparkles, note: "Companion Matchmaker" },
    { label: t.nav.community, icon: Users, note: "Kuttawaala & Catwaala" },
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
          value={menuOpen ? "more" : activeTab}
          onValueChange={handleTabChange}
          surface="hybrid"
          lens="frosted"
          blur={14}
          className="w-full"
        />
      </div>

      {/* Liquid Glass "More" navigation sheet */}
      <GlassDialog
        open={menuOpen}
        onOpenChange={(open) => {
          setMenuOpen(open);
        }}
      >
        <GlassDialogContent className="max-w-sm">
          <GlassDialogTitle>{t.brand.name}</GlassDialogTitle>
          <GlassDialogDescription>{t.brand.tagline}</GlassDialogDescription>

          <div className="mt-3 max-h-[55vh] min-h-0 space-y-1.5 overflow-y-auto pr-1">
            {menuLinks.map((entry) => {
              const Icon = entry.icon;
              return (
                <button
                  key={entry.label}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    document.getElementById("pillars")?.scrollIntoView({ behavior: "smooth" });
                    toast.info(entry.label, { description: entry.note });
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/80"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{entry.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{entry.note}</p>
                  </div>
                </button>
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
