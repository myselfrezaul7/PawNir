"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Camera,
  Edit3,
  Heart,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  Shield,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import {
  GlassButton,
  GlassCounter,
  GlassTabs,
} from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { ANIMALS } from "@/data/animals";
import { FOSTERS } from "@/data/fosters";
import { VETS } from "@/data/vets";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_PHOTO_BYTES,
  compressAvatar,
  isVideoFile,
} from "@/lib/image-compress";

type DashboardTab = "badges" | "favorites" | "reports" | "activity";

const BADGES = [
  { id: "member", name: "Pack Member", desc: "Joined PawNir", icon: Heart, tone: "bg-rose-500/15 text-rose-600 dark:text-rose-400" },
  { id: "reporter", name: "Street Guardian", desc: "Filed a rescue report", icon: Zap, tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  { id: "foster", name: "Safe Haven", desc: "Connected with a foster", icon: Shield, tone: "bg-sky-500/15 text-sky-600 dark:text-sky-400" },
  { id: "volunteer", name: "Rescue Squad", desc: "Applied to volunteer", icon: Sparkles, tone: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  { id: "adopter", name: "Forever Home", desc: "Applied to adopt", icon: Star, tone: "bg-purple-500/15 text-purple-600 dark:text-purple-400" },
  { id: "legend", name: "Community Hero", desc: "100+ impact points", icon: Award, tone: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300" },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "P";
}

function readLocalCount(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function DashboardClient() {
  const { user, profile, localReports, signInWithGoogle, signOut, updateProfile, toggleFavorite } =
    useAuth();
  const [tab, setTab] = useState<DashboardTab>("badges");
  const [editOpen, setEditOpen] = useState(false);

  const [editName, setEditName] = useState(profile.displayName);
  const [editDistrict, setEditDistrict] = useState(profile.district);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editBio, setEditBio] = useState(profile.bio);
  const [editPhoto, setEditPhoto] = useState(profile.photoURL);
  const [avatarWarning, setAvatarWarning] = useState<string | null>(null);
  const [avatarStatus, setAvatarStatus] = useState<string | null>(null);

  const [pledgesCount] = useState(() => readLocalCount("pawnir_local_pledges_v1"));
  const [donorsCount] = useState(() => readLocalCount("pawnir_local_donors_v1"));
  const [tributesCount] = useState(() => readLocalCount("pawnir_memorial_tributes_v1"));

  const earnedSet = new Set(profile.earnedBadges);
  if (profile.points >= 100) earnedSet.add("legend");

  const favoriteItems: Array<{
    id: string;
    title: string;
    meta: string;
    href: string;
    badge: string;
    phone?: string;
  }> = [
    ...VETS.filter((v) => profile.favorites.includes(v.id)).map((v) => ({
      id: v.id,
      title: v.name,
      meta: `${v.district}, ${v.division}`,
      href: `/vets?q=${encodeURIComponent(v.name)}`,
      badge: v.emergency24h ? "Vet 24/7" : "Vet",
      phone: v.phone,
    })),
    ...ANIMALS.filter((a) => profile.favorites.includes(a.id)).map((a) => ({
      id: a.id,
      title: a.name,
      meta: `${a.breed} · ${a.area}`,
      href: `/adopt/${a.id}`,
      badge: "Adopt",
    })),
    ...FOSTERS.filter((f) => profile.favorites.includes(f.id)).map((f) => ({
      id: f.id,
      title: f.name,
      meta: `${f.area}, ${f.city}`,
      href: `/fosters?q=${encodeURIComponent(f.name)}`,
      badge: f.category === "shelter" ? "Shelter" : "Foster",
      phone: f.phone ?? undefined,
    })),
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

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Dynamic Profile Hero Card */}
      <section className="glass-tile rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <button
            type="button"
            onClick={openEdit}
            aria-label="Edit profile photo"
            className="group relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-emerald-600/30 bg-emerald-600/12 sm:size-24"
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
              Edit
            </span>
          </button>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {profile.displayName}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                {user ? "Google Verified" : "Local Profile"}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground sm:justify-start sm:text-sm">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {profile.district}
              </span>
              {profile.email && <span>· {profile.email}</span>}
            </p>
            {profile.bio && (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {profile.bio}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <GlassButton type="button" onClick={openEdit} className="min-h-10 px-4 text-xs sm:text-sm">
                <Edit3 className="size-3.5" /> Edit Profile
              </GlassButton>
              {user ? (
                <GlassButton
                  type="button"
                  onClick={() => void signOut()}
                  className="min-h-10 px-4 text-xs sm:text-sm"
                >
                  <LogOut className="size-3.5" /> Sign Out
                </GlassButton>
              ) : (
                <GlassButton
                  type="button"
                  material="tinted"
                  onClick={() => void signInWithGoogle()}
                  className="min-h-10 bg-foreground px-4 text-xs text-background hover:opacity-90 sm:text-sm"
                >
                  <LogIn className="size-3.5" /> Login with Google
                </GlassButton>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2-Column Mobile Stat Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Impact Points
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 sm:text-3xl dark:text-emerald-400">
            <GlassCounter value={profile.points} />
          </p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Favorites
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
            <GlassCounter value={favoriteItems.length} />
          </p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            My Reports
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
            <GlassCounter value={localReports.length} />
          </p>
        </div>
        <div className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Badges Earned
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
            <GlassCounter value={earnedSet.size} />
          </p>
        </div>
      </div>

      {/* Dynamic GlassTabs */}
      <div className="scrollbar-none max-w-full overflow-x-auto pb-0.5 sm:overflow-visible">
        <GlassTabs<DashboardTab>
          aria-label="Dashboard sections"
          value={tab}
          onValueChange={setTab}
          options={[
            { value: "badges", label: "Badges" },
            { value: "favorites", label: `Favorites (${favoriteItems.length})` },
            { value: "reports", label: `Reports (${localReports.length})` },
            { value: "activity", label: "Activity" },
          ]}
        />
      </div>

      {/* Badges Tab — 2-col mobile */}
      {tab === "badges" && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
          {BADGES.map((badge) => {
            const Icon = badge.icon;
            const earned = earnedSet.has(badge.id);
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
                <h3 className="mt-3 font-display text-sm font-bold sm:text-base">{badge.name}</h3>
                <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">{badge.desc}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Favorites Tab — 2-col mobile */}
      {tab === "favorites" && (
        favoriteItems.length === 0 ? (
          <div className="glass-tile rounded-3xl p-8 text-center">
            <Heart className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">No favorites saved yet.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <Link href="/vets" className="inline-flex min-h-10 items-center rounded-full bg-emerald-700 px-5 text-xs font-semibold text-white">
                Browse Vets
              </Link>
              <Link href="/adopt" className="inline-flex min-h-10 items-center rounded-full border border-border bg-background px-5 text-xs font-semibold">
                Browse Pets
              </Link>
              <Link href="/fosters" className="inline-flex min-h-10 items-center rounded-full border border-border bg-background px-5 text-xs font-semibold">
                Browse Fosters
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
            {favoriteItems.map((item) => (
              <div key={item.id} className="glass-tile flex flex-col justify-between rounded-2xl p-3.5 sm:p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-border/80 bg-muted/80 px-2 py-0.5 text-[10px] font-semibold">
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
        )
      )}

      {/* My Reports Tab */}
      {tab === "reports" && (
        localReports.length === 0 ? (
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
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
            {localReports.map((rep) => (
              <article key={rep.id} className="glass-tile rounded-2xl p-3.5 sm:p-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50/90 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                  <span className="size-1.5 rounded-full bg-rose-500" aria-hidden="true" />
                  {rep.type}
                </span>
                <h3 className="mt-2.5 line-clamp-2 font-display text-sm font-bold sm:text-base">
                  {rep.title}
                </h3>
                <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">
                  {rep.area}, {rep.city}
                </p>
              </article>
            ))}
          </div>
        )
      )}

      {/* Activity Tab */}
      {tab === "activity" && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
          <div className="glass-tile rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-muted-foreground">Rescue Pledges</p>
            <p className="mt-1 font-display text-2xl font-bold">{pledgesCount}</p>
            <Link href="/donate" className="mt-2 inline-block text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
              Support funds →
            </Link>
          </div>
          <div className="glass-tile rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-muted-foreground">Donor Pets Added</p>
            <p className="mt-1 font-display text-2xl font-bold">{donorsCount}</p>
            <Link href="/donors" className="mt-2 inline-block text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
              Donor registry →
            </Link>
          </div>
          <div className="glass-tile col-span-2 rounded-2xl p-4 sm:col-span-1 sm:p-5">
            <p className="text-xs text-muted-foreground">Memorial Tributes</p>
            <p className="mt-1 font-display text-2xl font-bold">{tributesCount}</p>
            <Link href="/memorial" className="mt-2 inline-block text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
              Memorial wall →
            </Link>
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
