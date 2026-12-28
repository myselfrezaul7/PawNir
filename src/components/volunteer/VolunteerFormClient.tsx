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

    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      void import("canvas-confetti").then(({ default: confetti }) => {
        const canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.cssText =
          "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999";
        document.body.appendChild(canvas);
        const fire = confetti.create(canvas, { useWorker: false, resize: true });
        void fire({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#F59E0B", "#10B981", "#ffffff"],
          disableForReducedMotion: true,
        })?.finally(() => {
          canvas.remove();
        });
      });
    }
  };

  if (refId) {
    return (
      <div className="animate-zoom-in glass-tile mx-auto max-w-xl rounded-3xl border-emerald-600/35 p-8 text-center">
        <div className="mx-auto mb-6 inline-flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-lg shadow-emerald-500/15 sm:size-24 dark:bg-emerald-900/30 dark:text-emerald-400">
          <CheckCircle2 className="size-10 sm:size-12" />
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Application Received!
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          Reference: <span className="font-mono font-semibold text-foreground">{refId}</span> · +20 impact pts earned
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Thank you for offering your time and love. Our Rescue Squad coordinators will reach out soon.
        </p>
        <GlassButton
          type="button"
          className="mt-6 min-h-12 border-emerald-200 px-8 text-base transition-colors hover:bg-emerald-50 hover:text-emerald-700 dark:border-emerald-800 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-400"
          onClick={() => setRefId(null)}
        >
          Submit Another Application
        </GlassButton>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 2-Column Mobile Role Picker Grid */}
      <div className="reveal-up stagger-1">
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

      {/* Kuttawaala & Catwaala inspired 2-column Info + Form split */}
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Why Volunteer? */}
        <aside className="reveal-up stagger-2 glass-tile rounded-3xl p-6 shadow-xl shadow-amber-500/5 sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
          <h2 className="flex items-center gap-3 font-display text-2xl font-bold tracking-tight">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
              <Heart className="size-5 fill-current" />
            </span>
            Why Volunteer?
          </h2>

          <ul className="mt-6 space-y-5">
            {WHY_VOLUNTEER.map((item) => (
              <li
                key={item}
                className="group flex items-start gap-3.5 text-sm font-medium leading-relaxed text-muted-foreground sm:text-base"
              >
                <span className="mt-2 size-2 shrink-0 rounded-full bg-amber-500 transition-transform duration-300 group-hover:scale-150" />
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
        <div className="reveal-up stagger-3 glass-tile rounded-3xl p-6 shadow-2xl shadow-amber-500/10 sm:p-8 lg:col-span-7">
          <div className="space-y-4">
            {formError && (
              <p
                role="alert"
                className="animate-slide-down rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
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
                  autoComplete="name"
                  enterKeyHint="next"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 sm:text-sm"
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
                    inputMode="email"
                    enterKeyHint="next"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 sm:text-sm"
                  />
                </div>
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="font-semibold">Phone Number *</span>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX XXXXXX"
                    className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 sm:text-sm"
                  />
                </div>
              </label>
            </div>

            <label className="block space-y-1.5 text-sm">
              <span className="font-semibold">I want to help with…</span>
              <select
                autoComplete="off"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="min-h-12 w-full rounded-2xl border border-border bg-background/80 px-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 sm:text-sm"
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
                  inputMode="text"
                  enterKeyHint="done"
                  autoComplete="off"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us your district, availability, and why you'd like to join…"
                  className="w-full rounded-2xl border border-border bg-background/80 py-3 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 sm:text-sm"
                />
              </div>
            </label>

            <GlassActionButton
              onAction={handleAction}
              className="min-h-14 w-full justify-center text-base font-bold shadow-xl shadow-amber-500/10 transition-transform duration-150 active:scale-[0.98]"
            >
              Submit Application
            </GlassActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
