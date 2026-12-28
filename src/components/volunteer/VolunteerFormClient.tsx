"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Heart, Mail, MessageSquare, Phone, User } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import { useAuth } from "@/contexts/AuthContext";

const ROLES = [
  { value: "general", label: "General Help", desc: "Events & community support" },
  { value: "rescue", label: "Rescue & First Aid", desc: "Field rescue & treatment" },
  { value: "foster", label: "Short-Term Foster", desc: "Temporary safe home" },
  { value: "transport", label: "Vet Transport", desc: "Driving pets to clinics" },
  { value: "media", label: "Media & Stories", desc: "Photos & adoption reels" },
  { value: "events", label: "Adoption Events", desc: "Drives & awareness" },
] as const;

const WHY_VOLUNTEER = [
  "Make a direct impact on street dogs and cats across Bangladesh.",
  "Gain hands-on experience in rescue operations, triage, and recovery care.",
  "Join a supportive community of 450K+ passionate animal lovers.",
  "Unlimited wagging tails, purrs, and headbutts (guaranteed).",
];

export function VolunteerFormClient() {
  const { profile, addImpact } = useAuth();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [name, setName] = useState(
    profile.displayName !== "Animal Friend" ? profile.displayName : "",
  );
  const [email, setEmail] = useState(profile.email || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [role, setRole] = useState<string>("general");
  const [message, setMessage] = useState("");
  const [refId, setRefId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(".scroll-reveal"));
    if (typeof IntersectionObserver === "undefined") {
      items.forEach((item) => item.classList.add("scroll-reveal-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("scroll-reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [refId]);

  const fireConfetti = () => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    void import("canvas-confetti")
      .then(({ default: confetti }) => {
        const canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.cssText =
          "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999";
        document.body.appendChild(canvas);
        const fire = confetti.create(canvas, { useWorker: false, resize: true });
        void Promise.resolve(
          fire({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#F59E0B", "#10B981", "#ffffff"],
            disableForReducedMotion: true,
          }),
        ).finally(() => {
          canvas.remove();
        });
      })
      .catch(() => {
        // Decorative only — ignore confetti load errors
      });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);
    if (name.trim().length < 2 || !email.includes("@") || phone.trim().length < 6) {
      setFormError("Please enter your full name, a valid email, and your phone number.");
      return;
    }

    setSubmitting(true);
    try {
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
      const json = (await res.json().catch(() => ({}))) as {
        referenceId?: string;
        error?: string;
      };
      if (!res.ok) {
        setFormError(json.error || "Could not submit your application.");
        return;
      }
      addImpact(20, "volunteer");
      setRefId(json.referenceId || "VOL-OK");
      fireConfetti();
    } catch {
      setFormError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={rootRef}>
      {refId ? (
        <div className="animate-zoom-in glass-tile mx-auto max-w-xl rounded-3xl border-emerald-600/35 p-8 text-center">
          <div className="mx-auto mb-6 inline-flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-lg shadow-emerald-500/15 sm:size-24 dark:bg-emerald-900/30 dark:text-emerald-400">
            <CheckCircle2 className="size-10 sm:size-12" />
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Application Received!
          </h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Reference:{" "}
            <span className="font-mono font-semibold text-foreground">{refId}</span> · +20 impact
            pts earned
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Thank you for offering your time and love. Our Rescue Squad coordinators will reach out
            soon.
          </p>
          <GlassButton
            type="button"
            className="mt-6 min-h-12 border-emerald-200 px-8 text-base transition-colors hover:bg-emerald-50 hover:text-emerald-700 dark:border-emerald-800 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-400"
            onClick={() => setRefId(null)}
          >
            Submit Another Application
          </GlassButton>
        </div>
      ) : (
        /* Kuttawaala-inspired 2-column Info + Form split */
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: Why Volunteer? */}
          <aside className="scroll-reveal glass-tile rounded-3xl p-6 shadow-xl shadow-amber-500/5 sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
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
          <div className="scroll-reveal glass-tile rounded-3xl p-6 shadow-2xl shadow-amber-500/10 [transition-delay:90ms] sm:p-8 lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-4">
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
                  {ROLES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} — {option.desc}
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

              <GlassButton
                type="submit"
                material="tinted"
                disabled={submitting}
                aria-busy={submitting}
                className="min-h-14 w-full justify-center bg-amber-500 px-6 text-base font-bold text-zinc-950 shadow-xl shadow-amber-500/10 hover:bg-amber-400"
              >
                {submitting ? "Submitting Application…" : "Submit Application"}
              </GlassButton>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
