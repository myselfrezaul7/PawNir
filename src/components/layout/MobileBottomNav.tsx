"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore, type CSSProperties } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Cat,
  Dog,
  Droplets,
  Heart,
  HeartHandshake,
  Home as HomeIcon,
  Info,
  Menu,
  Moon,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Sun,
  User,
} from "lucide-react";
import {
  GlassMenu,
  GlassMenuCheckboxItem,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import { GlassTabBar, type GlassTabBarItem } from "@/components/liquid-glass/glass-tab-bar";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";

type MobileNavTab = "home" | "vets" | "adopt" | "report" | "other";

const emptySubscribe = () => () => {};

const DOCK_STYLE = {
  "--tab-bar-accent": "var(--ring)",
  bottom: "calc(0.75rem + env(safe-area-inset-bottom))",
} as CSSProperties;

const TAB_BAR_INLINE_STYLE: CSSProperties = {
  width: "100%",
};

export function MobileBottomNav() {
  const isDesktop = useMediaQuery("(min-width: 768px)", false);
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  const { user, profile, isAdmin } = useAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (isDesktop) return null;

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
            : "other";

  const isMoreActive = currentTab === "other";

  const navItems: GlassTabBarItem<MobileNavTab>[] = [
    { value: "home", label: t.nav.home, icon: <HomeIcon className="size-5" /> },
    { value: "vets", label: t.nav.vets, icon: <Stethoscope className="size-5" /> },
    { value: "adopt", label: t.nav.adopt, icon: <HeartHandshake className="size-5" /> },
    { value: "report", label: t.nav.report, icon: <AlertTriangle className="size-5" /> },
  ];

  const handleTabChange = (next: MobileNavTab) => {
    if (next === "home") router.push("/");
    else if (next === "vets") router.push("/vets");
    else if (next === "adopt") router.push("/adopt");
    else if (next === "report") router.push("/report");
  };

  const navigate = (href: string) => {
    router.push(href);
  };

  return (
    <div
      className="fixed left-3 right-3 z-50 mx-auto flex max-w-md items-center gap-2 md:hidden print:hidden"
      style={DOCK_STYLE}
    >
      {/* 4-tab floating Liquid Glass dock paired with 8px gap + circular GlassMenu trigger */}
      <GlassTabBar<MobileNavTab>
        aria-label="Mobile navigation"
        items={navItems}
        value={currentTab}
        onValueChange={handleTabChange}
        surface="hybrid"
        lens="frosted"
        blur={14}
        className="min-w-0 flex-1"
        style={TAB_BAR_INLINE_STYLE}
      />

      {/* Single-surface verbatim GlassMenu (onemorethink grow popup animation, 250ms open / 200ms close) */}
      <GlassMenu tempo="quick" surface="hybrid">
        <GlassMenuTrigger
          aria-label={t.nav.more}
          className={`size-[62px]! shrink-0 rounded-full! px-0! ${
            isMoreActive
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-neutral-900 dark:text-white"
          }`}
        >
          <Menu className="size-6" />
        </GlassMenuTrigger>

        <GlassMenuContent side="top" align="end" sideOffset={10} className="w-64">
          <div className="scrollbar-none max-h-[68dvh] overflow-y-auto overscroll-contain">
            {/* Account & Admin */}
            <GlassMenuGroup>
              <GlassMenuItem
                onSelect={() => navigate(user ? "/dashboard" : "/login")}
                className="h-10 text-sm"
              >
                <User className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span className="truncate font-semibold">
                  {user ? profile.displayName || t.mobileNav.account : t.mobileNav.account}
                </span>
                {user && (
                  <span className="ml-auto text-[11px] font-medium opacity-60">
                    {profile.points} pts
                  </span>
                )}
              </GlassMenuItem>
              {isAdmin && (
                <GlassMenuItem onSelect={() => navigate("/admin")} className="h-10 text-sm">
                  <ShieldCheck className="size-4 text-amber-600 dark:text-amber-400" />
                  <span className="truncate">{t.dashboardUI.adminShortcut}</span>
                </GlassMenuItem>
              )}
            </GlassMenuGroup>

            <GlassMenuSeparator />

            {/* Rescue & Care */}
            <GlassMenuGroup>
              <GlassMenuLabel>{t.mobileNav.rescueCare}</GlassMenuLabel>
              <GlassMenuItem onSelect={() => navigate("/fosters")} className="h-9 text-[14px]">
                <HomeIcon className="size-4 opacity-80" />
                <span className="truncate">{t.nav.fosters}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/donors")} className="h-9 text-[14px]">
                <Droplets className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.bloodDonors}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/lost-found")} className="h-9 text-[14px]">
                <AlertTriangle className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.lostFound}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/dogs")} className="h-9 text-[14px]">
                <Dog className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.dogsHub}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/cats")} className="h-9 text-[14px]">
                <Cat className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.catsHub}</span>
              </GlassMenuItem>
            </GlassMenuGroup>

            <GlassMenuSeparator />

            {/* Learn & Join */}
            <GlassMenuGroup>
              <GlassMenuLabel>{t.mobileNav.learnCommunity}</GlassMenuLabel>
              <GlassMenuItem onSelect={() => navigate("/guides")} className="h-9 text-[14px]">
                <BookOpen className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.careLibrary}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/quiz")} className="h-9 text-[14px]">
                <Info className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.matchmaker}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/community")} className="h-9 text-[14px]">
                <HeartHandshake className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.communityHub}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/memorial")} className="h-9 text-[14px]">
                <Heart className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.memorial}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/faq")} className="h-9 text-[14px]">
                <Info className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.faq}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/volunteer")} className="h-9 text-[14px]">
                <HeartHandshake className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.volunteer}</span>
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/donate")} className="h-9 text-[14px]">
                <Heart className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.supportFunds}</span>
              </GlassMenuItem>
              <GlassMenuItem
                onSelect={() => {
                  window.open("https://www.petbhai.com", "_blank", "noopener,noreferrer");
                }}
                className="h-9 text-[14px]"
              >
                <ShoppingBag className="size-4 opacity-80" />
                <span className="truncate">PetBhai Shop</span>
                <ArrowUpRight className="ml-auto size-3.5 opacity-55" />
              </GlassMenuItem>
              <GlassMenuItem onSelect={() => navigate("/about")} className="h-9 text-[14px]">
                <Info className="size-4 opacity-80" />
                <span className="truncate">{t.mobileNav.aboutContact}</span>
              </GlassMenuItem>
            </GlassMenuGroup>

            <GlassMenuSeparator />

            {/* Fast Native Menu Utilities */}
            <GlassMenuGroup>
              <GlassMenuCheckboxItem
                value="dark-mode"
                checked={isDark}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                closeOnSelect={false}
                className="h-9 text-[14px]"
              >
                {isDark ? <Sun className="size-4 opacity-80" /> : <Moon className="size-4 opacity-80" />}
                <span>{t.mobileNav.darkMode}</span>
              </GlassMenuCheckboxItem>
              <GlassMenuItem
                onSelect={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    void navigator.clipboard.writeText("16358");
                  }
                  toast.success(t.brand.helplineCopied, {
                    description: t.brand.helplineDesc,
                  });
                }}
                className="h-9 text-[14px]"
              >
                <Phone className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>{t.mobileNav.helplineShort}</span>
              </GlassMenuItem>
            </GlassMenuGroup>
          </div>
        </GlassMenuContent>
      </GlassMenu>
    </div>
  );
}
