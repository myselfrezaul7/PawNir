"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { CheckCircle2, Heart, Mail, MapPin, MessageSquare, Phone, User } from "lucide-react";
import { GlassActionButton, GlassButton } from "@/components/liquid-glass";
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

const LOCAL_VOLUNTEERS_KEY = "pawnir_local_volunteers_v1";

function persistLocalVolunteer(entry: {
  referenceId: string;
  name: string;
  area: string;
  role: string;
  createdAt: string;
}) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.parse(window.localStorage.getItem(LOCAL_VOLUNTEERS_KEY) || "[]");
    const list = Array.isArray(raw) ? raw : [];
    window.localStorage.setItem(LOCAL_VOLUNTEERS_KEY, JSON.stringify([entry, ...list].slice(0, 20)));
  } catch {
    // Ignore storage quota errors
  }
}

export function VolunteerFormClient() {
  const { user, profile, addImpact } = useAuth();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stackCardRef = useRef<HTMLElement | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);

  const [name, setName] = useState(
    profile.displayName !== "Animal Friend" ? profile.displayName : "",
  );
  const [email, setEmail] = useState(profile.email || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [area, setArea] = useState(profile.district || "Dhaka");
  const [role, setRole] = useState<string>("general");
  const [message, setMessage] = useState("");
  const [refId, setRefId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Subtle reveal observer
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
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [refId]);

  // Exact Kuttawaala sticky card-stack overlap progress on mobile/tablet (< 1024px)
  // Writes CSS custom property --stack-p directly via RAF (zero React re-renders, 120Hz native).
  useEffect(() => {
    if (refId) return;
    const card1 = stackCardRef.current;
    const card2 = formCardRef.current;
    if (!card1 || !card2) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      card1.style.setProperty("--stack-p", "0");
      return;
    }

    let rafId = 0;
    let lastProgress = "";

    const updateStackProgress = () => {
      rafId = 0;
      if (window.innerWidth >= 1024) {
        if (lastProgress !== "0") {
          lastProgress = "0";
          card1.style.setProperty("--stack-p", "0");
        }
        return;
      }
      const rect1 = card1.getBoundingClientRect();
      const rect2 = formCardRef.current?.getBoundingClientRect();
      if (!rect2) return;
      const height1 = Math.max(rect1.height, 1);
      // How much of Card 1 has been overlapped by Card 2 sliding up over it
      const overlap = Math.max(0, Math.min(height1, rect1.bottom - rect2.top));
      const formatted = (overlap / height1).toFixed(3);
      if (formatted !== lastProgress) {
        lastProgress = formatted;
        card1.style.setProperty("--stack-p", formatted);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateStackProgress);
      }
    };

    updateStackProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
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

  const submitApplication = async () => {
    if (submitting) return;
    setFormError(null);
    if (name.trim().length < 2 || !email.includes("@") || phone.trim().length < 6) {
      const msg = "Please enter your full name, a valid email, and your phone number.";
      setFormError(msg);
      throw new Error(msg);
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (user) {
        try {
          const token = await user.getIdToken();
          headers.Authorization = `Bearer ${token}`;
        } catch {
          // Proceed anonymously if token refresh fails
        }
      }

      const cleanArea = area.trim() || "Dhaka";
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          area: cleanArea,
          role,
          message: message.trim() || undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        referenceId?: string;
        error?: string;
      };
      if (!res.ok) {
        const msg = json.error || "Could not submit your application.";
        setFormError(msg);
        throw new Error(msg);
      }
      const referenceId = json.referenceId || `VOL-${Date.now().toString(36).toUpperCase()}`;
      persistLocalVolunteer({
        referenceId,
        name: name.trim(),
        area: cleanArea,
        role,
        createdAt: new Date().toISOString(),
      });
      addImpact(20, "volunteer");
      setRefId(referenceId);
      fireConfetti();
    } catch (err) {
      if (!(err instanceof Error) || !err.message) {
        setFormError("Network error while submitting. Please try again.");
      }
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitApplication().catch(() => {});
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
        /* Exact Kuttawaala 2-card sticky peel-over stack: unprefixed sticky top-20 z-0 on Card 1,
           elevated z-10 opaque frosted Card 2 slides up over it and peels cleanly down on scroll-up */
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Card 1: Why Volunteer? (sticky on mobile, tablet & desktop) */}
          <aside
            ref={stackCardRef}
            style={{ "--stack-p": "0" } as CSSProperties}
            className="sticky top-20 z-0 origin-top rounded-3xl border border-border/70 bg-surface/90 p-6 shadow-xl shadow-amber-500/5 backdrop-blur-xl will-change-transform max-lg:[opacity:calc(1-var(--stack-p,0)*0.22)] max-lg:[transform:scale(calc(1-var(--stack-p,0)*0.03))] sm:top-24 sm:rounded-[2.5rem] sm:p-8 lg:col-span-5"
          >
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

          {/* Card 2: Application Form (glides smoothly up over Card 1 on scroll-down, peels down on scroll-up) */}
          <div
            ref={formCardRef}
            className="relative z-10 rounded-3xl border border-border/80 bg-background/95 p-6 shadow-2xl shadow-amber-500/10 backdrop-blur-xl sm:rounded-[2.5rem] sm:p-8 lg:col-span-7 dark:bg-zinc-900/95"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <p
                  role="alert"
                  className="animate-slide-down rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
                >
                  {formError}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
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

                <label className="block space-y-1.5 text-sm">
                  <span className="font-semibold">District / Area</span>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      required
                      autoComplete="address-level2"
                      enterKeyHint="next"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. Dhanmondi, Dhaka"
                      className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 sm:text-sm"
                    />
                  </div>
                </label>
              </div>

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

              <div className="pt-1">
                <GlassActionButton
                  size="lg"
                  material="tinted"
                  pendingLabel="Submitting"
                  successLabel="Received"
                  errorLabel="Check form"
                  resetAfter={2500}
                  onAction={submitApplication}
                  className="bg-amber-500 text-zinc-950"
                >
                  Submit Application
                </GlassActionButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
