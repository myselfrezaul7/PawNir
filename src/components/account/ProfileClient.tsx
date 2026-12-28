"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Globe, MapPin } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function ProfileClient() {
  const { locale, toggleLocale } = useLanguage();
  const { profile, updateProfile } = useAuth();
  const [city, setCity] = useState(profile.district || "Dhaka");
  const [name, setName] = useState(profile.displayName || "");

  const handleSave = async () => {
    await updateProfile({ displayName: name, district: city });
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="glass-tile flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
        <div>
          <p className="font-display text-lg font-bold">{profile.displayName}</p>
          <p className="text-xs text-muted-foreground">
            {profile.district} · {profile.points} impact pts
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          Open Full Dashboard <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="glass-tile rounded-3xl p-5 sm:p-6">
        <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold">
          <Globe className="size-5 text-emerald-600" /> Language Preference
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Current:{" "}
          <span className="font-semibold text-foreground">
            {locale === "bn" ? "বাংলা (Bengali)" : "English"}
          </span>
        </p>
        <GlassButton type="button" className="mt-4 min-h-11 px-5" onClick={toggleLocale}>
          Switch to {locale === "bn" ? "English" : "বাংলা"}
        </GlassButton>
      </div>

      <div className="glass-tile space-y-4 rounded-3xl p-5 sm:p-6">
        <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold">
          <MapPin className="size-5 text-emerald-600" /> Profile &amp; District
        </h2>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSave();
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your display name"
            className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm"
          />
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Dhaka, Chattogram, Sylhet…"
            className="min-h-11 w-full rounded-xl border border-border bg-background/85 px-3.5 text-sm"
          />
          <GlassButton
            type="submit"
            material="tinted"
            className="min-h-11 justify-center bg-emerald-700 px-6 text-white hover:bg-emerald-800 dark:bg-emerald-600"
          >
            Save Preferences
          </GlassButton>
        </form>
      </div>
    </div>
  );
}
