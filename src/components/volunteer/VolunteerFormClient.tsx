"use client";

import { useState } from "react";
import {
  CalendarHeart,
  Car,
  CheckCircle2,
  Hand,
  Heart,
  Home,
  Mail,
  MessageSquare,
  Phone,
  ShieldPlus,
  Sparkles,
  User,
} from "lucide-react";
import { GlassActionButton, GlassButton } from "@/components/liquid-glass";
import { useAuth } from "@/contexts/AuthContext";

const ROLES = [
  { value: "general", label: "General Help", desc: "Events & community support", icon: Hand },
  { value: "rescue", label: "Rescue & First Aid", desc: "Field rescue & treatment", icon: ShieldPlus },
  { value: "foster", label: "Short-Term Foster", desc: "Temporary safe home", icon: Home },
  { value: "transport", label: "Vet Transport", desc: "Driving pets to clinics", icon: Car },
  { value: "media", label: "Media & Stories", desc: "Photos & adoption reels", icon: Sparkles },
  { value: "events", label: "Adoption Events", desc: "Drives & awareness", icon: CalendarHeart },
] as const;

const WHY_VOLUNTEER = [
  "Make a direct impact on street dogs and cats across Bangladesh.",
  "Gain hands-on experience in rescue operations, triage, and recovery care.",
  "Join a supportive community of 450K+ passionate animal lovers.",
  "Unlimited wagging tails, purrs, and headbutts (guaranteed).",
];

export function VolunteerFormClient() {
  const { profile, addImpact } = useAuth();
  const [name, setName] = useState(
    profile.displayName !== "Animal Friend" ? profile.displayName : "",
  );
  const [email, setEmail] = useState(profile.email || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [role, setRole] = useState<string>("general");
  const [message, setMessage] = useState("");
  const [refId, setRefId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleAction = async () => {
    setFormError(null);
    if (name.trim().length < 2 || !email.includes("@") || phone.trim().length < 6) {
      setFormError("Please enter your full name, a valid email, and your phone number.");
      throw new Error("Validation failed");
    }

    const res = await fetch("/api/volunteers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        message: message.trim() || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFormError(json?.error || "Could not submit your application.");
      throw new Error("Submission failed");
    }
    addImpact(20, "volunteer");
    setRefId(json.referenceId || "VOL-OK");
  };

  if (refId) {
    return (
      <div className="glass-tile mx-auto max-w-xl rounded-3xl border-emerald-600/35 p-8 text-center">
        <div className="mx-auto mb-5 inline-flex size-16 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-9" />
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight">
          Application Received!
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          Reference: <span className="font-mono font-semibold text-foreground">{refId}</span> · +20 impact pts earned
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Thank you for offering your time and love. Our Rescue Squad coordinators will reach out soon.
        </p>
        <GlassButton type="button" className="mt-6 min-h-11 px-6" onClick={() => setRefId(null)}>
          Submit Another Application
        </GlassButton>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 2-Column Mobile Role Picker Grid */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Choose how you want to help
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {ROLES.map((item) => {
            const Icon = item.icon;
            const active = role === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setRole(item.value)}
                className={`glass-tile gpu-card flex flex-col items-start rounded-2xl p-3.5 text-left transition-colors sm:p-4 ${
                  active
                    ? "border-amber-500/70 bg-amber-500/10 ring-1 ring-amber-500/40"
                    : ""
                }`}
              >
                <span
                  className={`inline-flex size-9 items-center justify-center rounded-xl ${
                    active
                      ? "bg-amber-500 text-zinc-950"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                </span>
                <span className="mt-2.5 font-display text-sm font-bold leading-tight">
                  {item.label}
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">{item.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Catwaala-inspired 2-column Info + Form split */}
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Why Volunteer? */}
        <aside className="glass-tile rounded-3xl p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
          <h2 className="flex items-center gap-3 font-display text-2xl font-bold tracking-tight">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
              <Heart className="size-5 fill-current" />
            </span>
            Why Volunteer?
          </h2>

          <ul className="mt-6 space-y-4">
            {WHY_VOLUNTEER.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm font-medium leading-relaxed text-muted-foreground sm:text-base"
              >
                <span className="mt-2 size-2 shrink-0 rounded-full bg-amber-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <blockquote className="mt-8 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-5 text-sm font-medium italic leading-relaxed text-amber-950 dark:text-amber-200">
            &ldquo;Saving one animal will not change the world, but surely for that one animal, the
            world will change forever.&rdquo;
          </blockquote>
        </aside>

        {/* Right: Application Form */}
        <div className="glass-tile rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-4">
            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {formError}
              </p>
            )}

            <label className="block space-y-1.5 text-sm">
              <span className="font-semibold">Full Name</span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-sm outline-none focus:border-amber-500"
                />
              </div>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm">
                <span className="font-semibold">Email Address</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-sm outline-none focus:border-amber-500"
                  />
                </div>
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="font-semibold">Phone Number *</span>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX XXXXXX"
                    className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-sm outline-none focus:border-amber-500"
                  />
                </div>
              </label>
            </div>

            <label className="block space-y-1.5 text-sm">
              <span className="font-semibold">I want to help with…</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="min-h-12 w-full rounded-2xl border border-border bg-background/80 px-4 text-sm outline-none focus:border-amber-500"
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label} — {r.desc}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-semibold">
                Message <span className="font-normal text-muted-foreground">(Optional)</span>
              </span>
              <div className="relative">
                <MessageSquare className="pointer-events-none absolute left-3.5 top-4 size-4 text-muted-foreground" />
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us your district, availability, and why you'd like to join…"
                  className="w-full rounded-2xl border border-border bg-background/80 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500"
                />
              </div>
            </label>

            <GlassActionButton
              onAction={handleAction}
              className="min-h-12 w-full justify-center text-base font-semibold"
            >
              Submit Application
            </GlassActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
