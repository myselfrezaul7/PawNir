"use client";

import { useState } from "react";
import { Globe, MapPin } from "lucide-react";
import { AuthStatusPanel } from "@/components/account/AuthStatusPanel";
import { GlassButton } from "@/components/liquid-glass";
import { useLanguage } from "@/contexts/LanguageContext";

const CITY_KEY = "pawnir_preferred_city";

export function ProfileClient() {
  const { locale, toggleLocale } = useLanguage();
  const [city, setCity] = useState(() => {
    if (typeof window === "undefined") return "Dhaka";
    try {
      return window.localStorage.getItem(CITY_KEY) || "Dhaka";
    } catch {
      return "Dhaka";
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveCity = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(CITY_KEY, city.trim() || "Dhaka");
    } catch {
      // Ignore storage errors
    }
    setSavedNotice(true);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <AuthStatusPanel />

      <div className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-6">
        <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold">
          <Globe className="size-5 text-emerald-600" /> Language Preference
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Current language: <span className="font-semibold text-foreground">{locale === "bn" ? "বাংলা (Bengali)" : "English"}</span>
        </p>
        <GlassButton type="button" className="mt-4 min-h-11 px-5" onClick={toggleLocale}>
          Switch to {locale === "bn" ? "English" : "বাংলা"}
        </GlassButton>
      </div>

      <form
        onSubmit={handleSaveCity}
        className="gpu-card space-y-4 rounded-3xl border border-border/70 bg-card/80 p-6"
      >
        <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold">
          <MapPin className="size-5 text-emerald-600" /> Preferred District / City
        </h2>
        <input
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setSavedNotice(false);
          }}
          placeholder="Dhaka, Chattogram, Sylhet..."
          className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <GlassButton
            type="submit"
            material="tinted"
            className="min-h-11 bg-emerald-700 px-6 text-white hover:bg-emerald-800"
          >
            Save Preference
          </GlassButton>
          {savedNotice && (
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Saved locally
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
