"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  Download,
  Droplets,
  Edit3,
  ExternalLink,
  Heart,
  HeartHandshake,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Trash2,
  Zap,
} from "lucide-react";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { toast } from "@/components/liquid-glass/glass-toast";
import { ShareButton } from "@/components/shared/ShareButton";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { ANIMALS } from "@/data/animals";
import { FOSTERS } from "@/data/fosters";
import { VETS } from "@/data/vets";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_PHOTO_BYTES,
  compressAvatar,
  isVideoFile,
} from "@/lib/image-compress";

type DashboardTab = "overview" | "bookings" | "saved" | "reports" | "badges" | "account";
type SavedFilter = "all" | "vet" | "foster" | "adopt";

interface LiveBooking {
  id: string;
  vetName: string;
  doctorName: string;
  date: string;
  time: string;
  mode: string;
  fee: number;
  petName?: string;
  status: string;
}

interface LocalVolunteerEntry {
  referenceId: string;
  name: string;
  area: string;
  role: string;
  createdAt: string;
}

interface LocalPledgeEntry {
  ref: string;
  fund: string;
  amount: number;
  donorName: string;
  createdAt: string;
}

const RANKS = [
  { key: "pack", min: 0, next: 50 },
  { key: "guardian", min: 50, next: 120 },
  { key: "haven", min: 120, next: 250 },
  { key: "captain", min: 250, next: 500 },
  { key: "hero", min: 500, next: 1000 },
] as const;

const BADGES = [
  { id: "member", icon: Heart, tone: "bg-rose-500/12 text-rose-700 dark:text-rose-300" },
  { id: "reporter", icon: Zap, tone: "bg-amber-500/12 text-amber-800 dark:text-amber-300" },
  { id: "foster", icon: Shield, tone: "bg-sky-500/12 text-sky-700 dark:text-sky-300" },
  { id: "volunteer", icon: Sparkles, tone: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  { id: "adopter", icon: Star, tone: "bg-purple-500/12 text-purple-700 dark:text-purple-300" },
  { id: "donor", icon: Droplets, tone: "bg-rose-500/12 text-rose-700 dark:text-rose-300" },
  { id: "sentinel", icon: MapPin, tone: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  { id: "legend", icon: Award, tone: "bg-foreground/8 text-foreground" },
] as const;

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "P"
  );
}

function readLocalArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function getRankInfo(points: number) {
  let current: (typeof RANKS)[number] = RANKS[0];
  for (const r of RANKS) {
    if (points >= r.min) current = r;
  }
  const span = Math.max(1, current.next - current.min);
  const pct = Math.min(100, Math.max(6, Math.round(((points - current.min) / span) * 100)));
  const remaining = Math.max(0, current.next - points);
  return { key: current.key, min: current.min, next: current.next, pct, remaining };
}

function statusPillClass(status: string): string {
  const s = status.toLowerCase();
  if (s === "confirmed" || s === "reunited" || s === "approved" || s === "completed") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
  }
  if (s === "cancelled" || s === "declined" || s === "rejected") {
    return "border-border bg-muted text-muted-foreground";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300";
}

export function DashboardClient() {
  const { t } = useLanguage();
  const {
    user,
    profile,
    localReports,
    isAdmin,
    isConfigured,
    signInWithGoogle,
    signOut,
    updateProfile,
    toggleFavorite,
    updateLocalReportStatus,
    resetLocalData,
  } = useAuth();

  const [tab, setTab] = useState<DashboardTab>("overview");
  const [savedFilter, setSavedFilter] = useState<SavedFilter>("all");
  const [editOpen, setEditOpen] = useState(false);

  const [editName, setEditName] = useState(profile.displayName);
  const [editDistrict, setEditDistrict] = useState(profile.district);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editBio, setEditBio] = useState(profile.bio);
  const [editPhoto, setEditPhoto] = useState(profile.photoURL);
  const [avatarWarning, setAvatarWarning] = useState<string | null>(null);
  const [avatarStatus, setAvatarStatus] = useState<string | null>(null);

  const [bookings, setBookings] = useState<LiveBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [volunteers] = useState<LocalVolunteerEntry[]>(() =>
    readLocalArray<LocalVolunteerEntry>("pawnir_local_volunteers_v1"),
  );
  const [pledges] = useState<LocalPledgeEntry[]>(() =>
    readLocalArray<LocalPledgeEntry>("pawnir_local_pledges_v1"),
  );
  const [donorsCount] = useState(() => readLocalArray("pawnir_local_donors_v1").length);
  const [tributesCount] = useState(() => readLocalArray("pawnir_memorial_tributes_v1").length);

  const fetchBookings = useCallback(async () => {
    if (!user) {
      setBookings([]);
      return;
    }
    setBookingsLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/bookings", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        setBookings([]);
        return;
      }
      const data = (await res.json()) as { bookings?: LiveBooking[] };
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch {
      setBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void user
      .getIdToken()
      .then((token) =>
        fetch("/api/bookings", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
      )
      .then((res) => (res.ok ? (res.json() as Promise<{ bookings?: LiveBooking[] }>) : null))
      .then((data) => {
        if (!cancelled) {
          setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
          setBookingsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBookings([]);
          setBookingsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!user || !window.confirm("Cancel this appointment request?")) return;
    setCancellingId(bookingId);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "cancel" }),
      });
      if (res.ok) {
        toast.success("Booking cancelled");
        await fetchBookings();
      } else {
        toast.error("Could not cancel that booking right now.");
      }
    } catch {
      toast.error("Network error while cancelling booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const favoriteItems = useMemo(() => {
    return [
      ...VETS.filter((v) => profile.favorites.includes(v.id)).map((v) => ({
        id: v.id,
        kind: "vet" as const,
        title: v.name,
        meta: `${v.district}, ${v.division}`,
        href: `/vets?q=${encodeURIComponent(v.name)}`,
        badge: v.emergency24h ? "Vet 24/7" : "Vet",
        phone: v.phone,
        shareUrl: v.mapUrl,
      })),
      ...FOSTERS.filter((f) => profile.favorites.includes(f.id)).map((f) => ({
        id: f.id,
        kind: "foster" as const,
        title: f.name,
        meta: `${f.area}, ${f.city}`,
        href: `/fosters?q=${encodeURIComponent(f.name)}`,
        badge: f.category === "shelter" ? "Shelter" : "Foster",
        phone: f.phone ?? undefined,
        shareUrl: f.googleMapsUrl,
      })),
      ...ANIMALS.filter((a) => profile.favorites.includes(a.id)).map((a) => ({
        id: a.id,
        kind: "adopt" as const,
        title: a.name,
        meta: `${a.breed} · ${a.area}`,
        href: `/adopt/${a.id}`,
        badge: a.species,
        phone: undefined,
        shareUrl: `https://pawnir.com/adopt/${a.id}`,
      })),
    ];
  }, [profile.favorites]);

  const filteredFavorites = useMemo(() => {
    if (savedFilter === "all") return favoriteItems;
    return favoriteItems.filter((item) => item.kind === savedFilter);
  }, [favoriteItems, savedFilter]);

  const districtVets = useMemo(() => {
    const q = (profile.district || "Dhaka").trim().toLowerCase();
    const matched = VETS.filter(
      (v) =>
        v.district.toLowerCase().includes(q) ||
        v.division.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q),
    );
    const pool = matched.length > 0 ? matched : VETS;
    return [...pool]
      .sort((a, b) => Number(b.emergency24h) - Number(a.emergency24h))
      .slice(0, 3);
  }, [profile.district]);

  const earnedSet = useMemo(() => {
    const set = new Set(profile.earnedBadges);
    if (profile.points >= 100) set.add("legend");
    if (favoriteItems.length >= 3) set.add("sentinel");
    if (donorsCount > 0) set.add("donor");
    if (volunteers.length > 0) set.add("volunteer");
    if (favoriteItems.some((i) => i.kind === "foster")) set.add("foster");
    if (localReports.length > 0) set.add("reporter");
    return set;
  }, [profile.earnedBadges, profile.points, favoriteItems, donorsCount, volunteers.length, localReports.length]);

  const totalSubmissions =
    localReports.length + bookings.length + volunteers.length + pledges.length + donorsCount + tributesCount;

  const rank = getRankInfo(profile.points);
  const rankName = t.dashboardUI.ranks[rank.key];
  const ringCircumference = 2 * Math.PI * 24;
  const ringOffset = ringCircumference - (rank.pct / 100) * ringCircumference;

  const quests = [
    {
      id: "profile",
      label: t.dashboardUI.quests.profile,
      done: profile.displayName !== "Animal Friend" && Boolean(profile.district),
      action: () => openEdit(),
      cta: t.dashboardUI.quests.profileCta,
    },
    {
      id: "save-vet",
      label: t.dashboardUI.quests.saveVet,
      done: favoriteItems.some((i) => i.kind === "vet"),
      href: "/vets?emergency=1",
      cta: t.dashboardUI.quests.saveVetCta,
    },
    {
      id: "volunteer",
      label: t.dashboardUI.quests.volunteer,
      done: volunteers.length > 0 || earnedSet.has("volunteer"),
      href: "/volunteer",
      cta: t.dashboardUI.quests.volunteerCta,
    },
    {
      id: "report",
      label: t.dashboardUI.quests.report,
      done: localReports.length > 0,
      href: "/report",
      cta: t.dashboardUI.quests.reportCta,
    },
  ];

  const openEdit = () => {
    setEditName(profile.displayName);
    setEditDistrict(profile.district);
    setEditPhone(profile.phone);
    setEditBio(profile.bio);
    setEditPhoto(profile.photoURL);
    setAvatarWarning(null);
    setAvatarStatus(null);
    setEditOpen(true);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAvatarWarning(null);
    setAvatarStatus(null);

    if (isVideoFile(file)) {
      setAvatarWarning("Videos aren't allowed — please pick a JPG, PNG, or WebP photo (max 5 MB).");
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setAvatarWarning("Only JPG, PNG, or WebP photos are supported.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setAvatarWarning("Photo exceeds the 5 MB limit. Please choose a smaller image.");
      return;
    }

    try {
      const { dataUrl, sizeBytes } = await compressAvatar(file);
      setEditPhoto(dataUrl);
      setAvatarStatus(`Optimized to ${Math.max(1, Math.round(sizeBytes / 1024))} KB (256×256)`);
    } catch {
      setAvatarWarning("Could not process that image. Please try another JPG, PNG, or WebP photo.");
    }
  };

  const handleSaveProfile = async () => {
    await updateProfile({
      displayName: editName,
      district: editDistrict,
      phone: editPhone,
      bio: editBio,
      photoURL: editPhoto,
    });
    setEditOpen(false);
  };

  const handleExportMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      source: "https://pawnir.com/dashboard",
      profile: {
        displayName: profile.displayName,
        email: profile.email,
        district: profile.district,
        bio: profile.bio,
        points: profile.points,
        rank: rankName,
        favorites: profile.favorites,
        earnedBadges: Array.from(earnedSet),
      },
      bookings,
      localReports,
      volunteers,
      pledges,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pawnir-my-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Personal data exported");
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {t.dashboardUI.pageTitle}
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          {t.dashboardUI.pageSubtitle}
        </p>
      </div>

      {/* Admin Quick-Access Banner (visible strictly to server-verified Admins) */}
      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-zinc-950">
              <ShieldCheck className="size-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-foreground">{t.dashboardUI.adminShortcut}</p>
              <p className="text-xs text-muted-foreground">{t.dashboardUI.adminShortcutSub}</p>
            </div>
          </div>
          <Link
            href="/admin"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background transition-opacity hover:opacity-90"
          >
            {t.dashboardUI.openAdmin} <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}

      {/* Section 1: Editorial Identity & Rescue Rank Ring Hero */}
      <section className="glass-tile rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-5">
            <button
              type="button"
              onClick={openEdit}
              aria-label="Edit profile photo"
              className="group relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-emerald-600/30 bg-emerald-600/12 sm:size-22"
            >
              {profile.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  className="size-full object-cover"
                />
              ) : (
                <span className="font-display text-2xl font-bold text-emerald-700 sm:text-3xl dark:text-emerald-300">
                  {getInitials(profile.displayName)}
                </span>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                {t.dashboardUI.editPhoto}
              </span>
            </button>

            <div className="min-w-0 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {profile.displayName}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  {user ? t.dashboardUI.cloudSynced : t.dashboardUI.localMode}
                </span>
              </div>

              <p className="mt-1 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground sm:justify-start sm:text-sm">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" /> {profile.district}
                </span>
                {profile.email && <span className="truncate">· {profile.email}</span>}
              </p>

              {profile.bio && (
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  {profile.bio}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <GlassButton type="button" onClick={openEdit} className="min-h-10 px-4 text-xs sm:text-sm">
                  <Edit3 className="size-3.5" /> {t.dashboardUI.editProfile}
                </GlassButton>
                {user ? (
                  <GlassButton
                    type="button"
                    onClick={() => void signOut()}
                    className="min-h-10 px-4 text-xs sm:text-sm"
                  >
                    <LogOut className="size-3.5" /> {t.dashboardUI.signOut}
                  </GlassButton>
                ) : (
                  <GlassButton
                    type="button"
                    material="tinted"
                    onClick={() => void signInWithGoogle()}
                    className="min-h-10 bg-foreground px-4 text-xs text-background hover:opacity-90 sm:text-sm"
                  >
                    <LogIn className="size-3.5" /> {t.dashboardUI.loginWithGoogle}
                  </GlassButton>
                )}
              </div>
            </div>
          </div>

          {/* Rescue Rank Progress Ring — focal WebGL2 GlassCard over subtle ambient glow */}
          <div className="relative sm:shrink-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-[30px] bg-gradient-to-br from-emerald-500/20 via-transparent to-amber-500/20 blur-xl dark:from-emerald-400/25 dark:to-amber-400/20"
            />
            <GlassCard
              surface="hybrid"
              tintAmount="default"
              className="relative flex items-center justify-center gap-3.5 rounded-[24px] px-4 py-3.5 sm:shrink-0"
            >
              <svg viewBox="0 0 60 60" className="size-14 shrink-0 -rotate-90" aria-hidden="true">
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-border"
                />
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="text-emerald-600 transition-[stroke-dashoffset] duration-700 dark:text-emerald-400"
                />
              </svg>
              <div className="min-w-0 text-left">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {t.dashboardUI.rescueRank}
                </p>
                <p className="font-display text-base font-bold leading-snug text-foreground">
                  {rankName}
                </p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {rank.remaining > 0
                    ? `${rank.remaining} ${t.dashboardUI.ptsToNext}`
                    : t.dashboardUI.topRank}
                </p>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Section 2: One-Tap Rescue Command Strip */}
      <section aria-label="Quick rescue actions" className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <Link
          href="/report"
          className="gpu-card group flex min-h-14 items-center gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 transition-colors hover:bg-rose-500/14"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
            <AlertTriangle className="size-4" />
          </span>
          <span className="min-w-0 text-sm font-semibold text-foreground">{t.dashboardUI.reportSos}</span>
        </Link>
        <Link
          href="/vets?emergency=1"
          className="gpu-card group flex min-h-14 items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-3.5 py-3 transition-colors hover:bg-emerald-500/14"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white dark:bg-emerald-600">
            <Stethoscope className="size-4" />
          </span>
          <span className="min-w-0 text-sm font-semibold text-foreground">{t.dashboardUI.emergencyVet}</span>
        </Link>
        <a
          href="tel:16358"
          className="gpu-card group flex min-h-14 items-center gap-3 rounded-2xl border border-border/80 bg-surface/85 px-3.5 py-3 transition-colors hover:bg-muted"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
            <Phone className="size-4" />
          </span>
          <span className="min-w-0 text-sm font-semibold text-foreground">{t.dashboardUI.dlsLine}</span>
        </a>
        <Link
          href="/volunteer"
          className="gpu-card group flex min-h-14 items-center gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/8 px-3.5 py-3 transition-colors hover:bg-amber-500/14"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-zinc-950">
            <HeartHandshake className="size-4" />
          </span>
          <span className="min-w-0 text-sm font-semibold text-foreground">{t.dashboardUI.volunteerSquad}</span>
        </Link>
      </section>

      {/* Section 3: Zero-WebGL Tabular-Nums KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t.dashboardUI.kpiImpact}
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-emerald-700 sm:text-3xl dark:text-emerald-400">
            {profile.points}
          </p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t.dashboardUI.kpiSaved}
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums sm:text-3xl">
            {favoriteItems.length}
          </p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t.dashboardUI.kpiSubmissions}
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums sm:text-3xl">
            {totalSubmissions}
          </p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t.dashboardUI.kpiBadges}
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums sm:text-3xl">
            {earnedSet.size}/{BADGES.length}
          </p>
        </div>
      </div>

      {/* Section 4: Instant Zero-WebGL Scrollable 6-Tab Workspace */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="scrollbar-none scroll-strip-fade flex max-w-full snap-x items-center gap-1.5 overflow-x-auto pb-1 pr-6"
      >
        {(
          [
            { value: "overview" as const, label: t.dashboardUI.tabOverview },
            {
              value: "bookings" as const,
              label: `${t.dashboardUI.tabBookings} (${bookings.length + volunteers.length})`,
            },
            {
              value: "saved" as const,
              label: `${t.dashboardUI.tabSaved} (${favoriteItems.length})`,
            },
            {
              value: "reports" as const,
              label: `${t.dashboardUI.tabReports} (${localReports.length})`,
            },
            { value: "badges" as const, label: t.dashboardUI.tabBadges },
            { value: "account" as const, label: t.dashboardUI.tabAccount },
          ] as const
        ).map((item) => {
          const active = tab === item.value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.value)}
              className={`min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors ${
                active
                  ? "bg-foreground text-background shadow-sm"
                  : "glass-tile text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {tab === "overview" && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Next Impact Quests */}
          <div className="glass-tile rounded-3xl p-5 sm:p-6 lg:col-span-5">
            <h3 className="font-display text-lg font-bold tracking-tight">
              {t.dashboardUI.questsTitle}
            </h3>
            <ul className="mt-4 divide-y divide-border/60">
              {quests.map((q) => (
                <li key={q.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="flex min-w-0 items-center gap-2.5 text-sm">
                    <CheckCircle2
                      className={`size-4 shrink-0 ${
                        q.done ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground/45"
                      }`}
                    />
                    <span className={q.done ? "text-muted-foreground line-through" : "font-medium"}>
                      {q.label}
                    </span>
                  </span>
                  {!q.done &&
                    (q.href ? (
                      <Link
                        href={q.href}
                        className="shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                      >
                        {q.cta}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={q.action}
                        className="shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                      >
                        {q.cta}
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          </div>

          {/* District-Matched Emergency & Verified Vets */}
          <div className="glass-tile rounded-3xl p-5 sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold tracking-tight">
                {t.dashboardUI.districtVetsTitle}
              </h3>
              <Link
                href={`/vets?q=${encodeURIComponent(profile.district || "Dhaka")}`}
                className="shrink-0 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                {t.dashboardUI.viewAll}
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {districtVets.map((vet) => (
                <div
                  key={vet.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/65 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-bold">{vet.name}</p>
                      {vet.emergency24h && (
                        <span className="rounded-full bg-rose-500/12 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                          24/7
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {vet.district}, {vet.division} · {vet.usesHelpline ? "16358 (DLS)" : vet.phone}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <a
                      href={`tel:${vet.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex min-h-10 items-center gap-1 rounded-full bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                    >
                      <Phone className="size-3" /> {t.dashboardUI.call}
                    </a>
                    <a
                      href={vet.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${vet.name} on Google Maps`}
                      className="inline-flex min-h-10 items-center gap-1 rounded-full border border-border bg-surface px-3 text-xs font-semibold hover:bg-muted"
                    >
                      {t.dashboardUI.map} <ExternalLink className="size-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Bookings & Requests */}
      {tab === "bookings" && (
        <div className="space-y-6">
          <div className="glass-tile rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                <Calendar className="size-5 text-emerald-700 dark:text-emerald-400" />
                Vet Appointment Requests
              </h3>
              <Link href="/vets" className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                Book a vet →
              </Link>
            </div>
            {!user ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Sign in with Google to view and manage live cloud vet bookings.
              </p>
            ) : bookingsLoading ? (
              <p className="mt-3 text-sm text-muted-foreground">Loading your bookings…</p>
            ) : bookings.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No appointment requests yet. Visit a bookable partner clinic in /vets to request a slot.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border/60">
                {bookings.map((b) => (
                  <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm">
                    <div>
                      <p className="font-semibold">
                        {b.vetName} <span className="font-normal text-muted-foreground">({b.doctorName})</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {b.date} · {b.time} · {b.mode} · {b.fee} BDT {b.petName ? `· ${b.petName}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusPillClass(b.status)}`}>
                        {b.status}
                      </span>
                      {(b.status === "pending" || b.status === "confirmed") && (
                        <button
                          type="button"
                          disabled={cancellingId === b.id}
                          onClick={() => void handleCancelBooking(b.id)}
                          className="rounded-full border border-border px-3 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                        >
                          {cancellingId === b.id ? "Cancelling…" : "Cancel"}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="glass-tile rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Volunteer Applications
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">{volunteers.length}</p>
              {volunteers[0] && (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Latest: <span className="font-mono text-foreground">{volunteers[0].referenceId}</span> ({volunteers[0].role})
                </p>
              )}
              <Link href="/volunteer" className="mt-3 inline-block text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                Join squad →
              </Link>
            </div>
            <div className="glass-tile rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Rescue Pledges
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">{pledges.length}</p>
              {pledges[0] && (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Latest: {pledges[0].amount} BDT ({pledges[0].fund})
                </p>
              )}
              <Link href="/donate" className="mt-3 inline-block text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                Support funds →
              </Link>
            </div>
            <div className="glass-tile rounded-2xl p-5 sm:col-span-2 lg:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Donors &amp; Memorials
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">
                {donorsCount + tributesCount}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {donorsCount} donor entries · {tributesCount} tributes
              </p>
              <Link href="/donors" className="mt-3 inline-block text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                Donor registry →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Saved Places */}
      {tab === "saved" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["all", "vet", "foster", "adopt"] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={savedFilter === f}
                onClick={() => setSavedFilter(f)}
                className={`min-h-10 rounded-full border px-4 text-xs font-semibold capitalize transition-colors ${
                  savedFilter === f
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground"
                }`}
              >
                {f === "all" ? `All (${favoriteItems.length})` : f}
              </button>
            ))}
          </div>

          {filteredFavorites.length === 0 ? (
            <div className="glass-tile rounded-3xl p-8 text-center">
              <Heart className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">No favorites saved in this view yet.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <Link href="/vets" className="inline-flex min-h-10 items-center rounded-full bg-emerald-700 px-5 text-xs font-semibold text-white">
                  Browse Vets
                </Link>
                <Link href="/fosters" className="inline-flex min-h-10 items-center rounded-full border border-border bg-background px-5 text-xs font-semibold">
                  Browse Fosters
                </Link>
                <Link href="/adopt" className="inline-flex min-h-10 items-center rounded-full border border-border bg-background px-5 text-xs font-semibold">
                  Browse Pets
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {filteredFavorites.map((item) => (
                <div key={item.id} className="glass-tile flex flex-col justify-between rounded-2xl p-3.5 sm:p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-border/80 bg-muted/80 px-2 py-0.5 text-[10px] font-semibold capitalize">
                        {item.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.id, item.title)}
                        aria-label={`Remove ${item.title}`}
                        className="text-rose-500 hover:opacity-80"
                      >
                        <Heart className="size-4 fill-current" />
                      </button>
                    </div>
                    <h3 className="mt-2.5 line-clamp-2 font-display text-sm font-bold sm:text-base">{item.title}</h3>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground sm:text-xs">{item.meta}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {item.phone && (
                      <a
                        href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-full bg-emerald-700 px-3 text-[11px] font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
                      >
                        <Phone className="size-3" /> Call
                      </a>
                    )}
                    <ShareButton
                      compact
                      title={item.title}
                      text={`${item.title} — ${item.meta}`}
                      url={item.shareUrl}
                      ariaLabel={`Share ${item.title}`}
                    />
                    <Link
                      href={item.href}
                      className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      View <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: My Reports */}
      {tab === "reports" &&
        (localReports.length === 0 ? (
          <div className="glass-tile rounded-3xl p-8 text-center">
            <AlertTriangle className="mx-auto size-8 text-rose-500" />
            <p className="mt-3 text-sm font-medium">You haven&apos;t filed a rescue report yet.</p>
            <Link
              href="/report"
              className="mt-4 inline-flex min-h-10 items-center rounded-full bg-rose-600 px-5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Report an Animal in Need
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {localReports.map((rep) => (
              <article key={rep.id} className="glass-tile flex flex-col justify-between rounded-2xl p-4 sm:p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50/90 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                      {rep.type} · {rep.species}
                    </span>
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${statusPillClass(rep.status)}`}>
                      {rep.status}
                    </span>
                  </div>
                  <h3 className="mt-2.5 line-clamp-2 font-display text-sm font-bold sm:text-base">
                    {rep.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {rep.area}, {rep.city}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateLocalReportStatus(rep.id, rep.status === "reunited" ? "open" : "reunited")
                    }
                    className="inline-flex min-h-9 items-center rounded-full border border-border bg-background px-3 text-xs font-semibold hover:bg-muted"
                  >
                    {rep.status === "reunited" ? "Reopen" : "Mark Reunited"}
                  </button>
                  <ShareButton
                    compact
                    title={rep.title}
                    text={`${rep.type.toUpperCase()} ${rep.species} in ${rep.area}, ${rep.city}`}
                    url="https://pawnir.com/lost-found"
                    ariaLabel={`Share ${rep.title}`}
                  />
                </div>
              </article>
            ))}
          </div>
        ))}

      {/* Tab 5: Badges */}
      {tab === "badges" && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4">
          {BADGES.map((badge) => {
            const Icon = badge.icon;
            const earned = earnedSet.has(badge.id);
            const copy = t.dashboardUI.badges[badge.id];
            return (
              <div
                key={badge.id}
                className={`glass-tile rounded-2xl p-4 text-center transition-opacity sm:p-5 ${
                  earned ? "opacity-100" : "opacity-50 grayscale"
                }`}
              >
                <div className={`mx-auto inline-flex size-11 items-center justify-center rounded-2xl ${badge.tone}`}>
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold">{copy.name}</h3>
                <p className="mt-1 text-[11px] text-muted-foreground">{copy.desc}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 6: Account & Personal Data */}
      {tab === "account" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass-tile space-y-3 rounded-3xl p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold">Cloud Sync Status</h3>
            <p className="text-sm text-muted-foreground">
              {user
                ? `Signed in as ${user.email}. Profile updates, saved places, and impact points sync automatically when Firestore is connected.`
                : isConfigured
                  ? "Sign in with Google or Email to sync your favorites, rescue reports, and vet bookings across devices."
                  : "Cloud sync activates once Firebase keys are connected. All data stays safely in this browser."}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <GlassButton type="button" onClick={openEdit} className="min-h-10 px-4 text-xs">
                <Edit3 className="size-3.5" /> Edit Profile
              </GlassButton>
              {user ? (
                <GlassButton type="button" onClick={() => void signOut()} className="min-h-10 px-4 text-xs">
                  <LogOut className="size-3.5" /> Sign Out
                </GlassButton>
              ) : (
                <GlassButton
                  type="button"
                  material="tinted"
                  onClick={() => void signInWithGoogle()}
                  className="min-h-10 bg-foreground px-4 text-xs text-background"
                >
                  <LogIn className="size-3.5" /> Continue with Google
                </GlassButton>
              )}
            </div>
          </div>

          <div className="glass-tile space-y-3 rounded-3xl p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold">Privacy &amp; Data Control</h3>
            <p className="text-sm text-muted-foreground">
              Download a full copy of your profile, favorites, and activity at any time — zero lock-in.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleExportMyData}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-muted"
              >
                <Download className="size-3.5" /> {t.dashboardUI.exportData}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Clear all locally saved PawNir profile, favorites, and activity in this browser?")) {
                    resetLocalData();
                  }
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
              >
                <Trash2 className="size-3.5" /> {t.dashboardUI.clearCache}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile GlassDialog (with 5 MB photo-only, no-video avatar check) */}
      <GlassDialog open={editOpen} onOpenChange={setEditOpen}>
        <GlassDialogContent className="max-w-md">
          <div className="space-y-1">
            <GlassDialogTitle>Edit Profile</GlassDialogTitle>
            <GlassDialogDescription>
              Updates save locally and sync to Firestore once signed in with Google.
            </GlassDialogDescription>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="size-14 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                {editPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={editPhoto} alt="Avatar preview" className="size-full object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center font-display text-lg font-bold text-muted-foreground">
                    {getInitials(editName)}
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold hover:bg-muted">
                  <Camera className="size-3.5 text-emerald-600" /> Upload photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarChange}
                    className="sr-only"
                  />
                </label>
                <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Info className="size-3 shrink-0" /> JPG/PNG/WebP · Max 5 MB · No videos
                </p>
              </div>
            </div>

            {avatarStatus && (
              <p
                role="status"
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-300"
              >
                {avatarStatus}
              </p>
            )}

            {avatarWarning && (
              <p
                role="status"
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-800 dark:text-amber-300"
              >
                {avatarWarning}
              </p>
            )}

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Display Name</span>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">District</span>
                <input
                  value={editDistrict}
                  onChange={(e) => setEditDistrict(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3 text-sm"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Phone (private)</span>
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3 text-sm"
                />
              </label>
            </div>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Short Bio</span>
              <textarea
                rows={2}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Rescuer, foster parent, or animal lover…"
                className="w-full rounded-xl border border-border bg-background/85 p-3 text-sm"
              />
            </label>

            <GlassButton
              type="button"
              material="tinted"
              onClick={() => void handleSaveProfile()}
              className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              Save Profile
            </GlassButton>
          </div>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
