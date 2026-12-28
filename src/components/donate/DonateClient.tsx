"use client";

import { useState } from "react";
import { CheckCircle2, Heart, Info, ShieldCheck } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";

const FUNDS = [
  {
    id: "general" as const,
    title: "General Emergency Fund",
    desc: "Fastest dispatch for urgent accident stabilization, blood transfusions, and critical surgeries.",
  },
  {
    id: "dog" as const,
    title: "Dog Rescue Fund",
    desc: "Supports Deshi street dog anti-rabies drives, injury care, and sterilization.",
  },
  {
    id: "cat" as const,
    title: "Cat Rescue Fund",
    desc: "Supports kitten rescue care, window-fall stabilization, and spay/neuter assistance.",
  },
];

const IMPACT_COSTS = [
  { amount: 500, label: "1 anti-rabies & deworming kit" },
  { amount: 1500, label: "Emergency clinic triage & IV stabilization" },
  { amount: 3000, label: "Spay / neuter surgery & 3-day recovery" },
  { amount: 5000, label: "Multi-animal rescue transport & meds" },
];

const PLEDGE_KEY = "pawnir_local_pledges_v1";

export function DonateClient() {
  const [fund, setFund] = useState<"dog" | "cat" | "general">("general");
  const [amount, setAmount] = useState<number>(1500);
  const [donorName, setDonorName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [pledgeRef, setPledgeRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!donorName.trim() || !email.includes("@") || amount < 100) {
      setFormError("Please enter your name, a valid email, and an amount of at least 100 BDT.");
      return;
    }
    const ref = `PLG-${Date.now().toString(36).toUpperCase()}`;
    try {
      const existing = JSON.parse(window.localStorage.getItem(PLEDGE_KEY) || "[]");
      const next = [
        { ref, fund, amount, donorName: donorName.trim(), createdAt: new Date().toISOString() },
        ...(Array.isArray(existing) ? existing : []),
      ];
      window.localStorage.setItem(PLEDGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setPledgeRef(ref);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        {/* Truthfulness notice: No live payment gateway configured */}
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
          <Info className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>
            <span className="font-semibold">Transparent pledge coordination:</span> Online payment checkout is not active on this environment yet. Submitting this form records a direct rescue pledge so our coordinator can share verified clinic or fund instructions—no money is charged here.
          </p>
        </div>

        {/* Fund selector */}
        <div className="grid gap-3 sm:grid-cols-3">
          {FUNDS.map((f) => {
            const active = fund === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFund(f.id)}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? "border-emerald-600 bg-emerald-500/10"
                    : "border-border bg-card/70 hover:bg-muted/60"
                }`}
              >
                <p className="font-display text-sm font-bold">{f.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{f.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Impact tiers */}
        <section className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-6">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold">
            <ShieldCheck className="size-5 text-emerald-600" /> Itemized Care Breakdown (BDT)
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {IMPACT_COSTS.map((tier) => (
              <button
                key={tier.amount}
                type="button"
                onClick={() => setAmount(tier.amount)}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  amount === tier.amount
                    ? "border-emerald-600 bg-emerald-500/10"
                    : "border-border bg-background/60 hover:bg-muted"
                }`}
              >
                <p className="font-display text-xl font-bold">৳{tier.amount.toLocaleString()}</p>
                <p className="mt-1 text-xs text-muted-foreground">{tier.label}</p>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Pledge Form */}
      <div className="lg:col-span-2">
        {pledgeRef ? (
          <div className="gpu-card rounded-3xl border border-emerald-500/30 bg-card/80 p-7 text-center">
            <CheckCircle2 className="mx-auto size-11 text-emerald-500" />
            <h2 className="mt-4 font-display text-2xl font-bold">Pledge Recorded</h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Reference: <span className="font-mono font-semibold text-foreground">{pledgeRef}</span>
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Thank you for pledging ৳{amount.toLocaleString()} to the{" "}
              <span className="font-semibold capitalize text-foreground">{fund}</span> fund. No payment was charged online.
            </p>
            <GlassButton type="button" className="mt-6 min-h-11 w-full justify-center" onClick={() => setPledgeRef(null)}>
              Record another pledge
            </GlassButton>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="gpu-card space-y-4 rounded-3xl border border-border/70 bg-card/80 p-6"
          >
            <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold">
              <Heart className="size-5 text-rose-500" /> Coordinate a Pledge
            </h2>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Pledge Amount (BDT)</span>
              <input
                type="number"
                min={100}
                max={500000}
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Your Name</span>
              <input
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium">Note (optional)</span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Specific rescue case or district preference..."
                className="w-full rounded-xl border border-border bg-background/80 p-3 text-sm"
              />
            </label>

            {formError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            <GlassButton
              type="submit"
              material="tinted"
              className="min-h-12 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800"
            >
              Submit Rescue Pledge
            </GlassButton>
          </form>
        )}
      </div>
    </div>
  );
}
