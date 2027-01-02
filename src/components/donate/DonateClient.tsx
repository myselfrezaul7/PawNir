"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Heart,
  Info,
  Pill,
  Scissors,
  ShieldCheck,
  Syringe,
  Wallet,
} from "lucide-react";
import { GlassActionButton, GlassButton } from "@/components/liquid-glass";

const DONATION_OPTIONS = [
  {
    id: "medicine",
    fund: "general" as const,
    title: "Donate Medicine",
    desc: "Essential meds for injured strays.",
    icon: Pill,
    amountLabel: "Any BDT",
    presetAmount: 500,
    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/35 dark:text-blue-400",
  },
  {
    id: "vaccine",
    fund: "dog" as const,
    title: "Sponsor Vaccine",
    desc: "Rabies or 7-in-1 / Tricat shot.",
    icon: Syringe,
    amountLabel: "৳1,000",
    presetAmount: 1000,
    iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/35 dark:text-emerald-400",
  },
  {
    id: "neuter",
    fund: "cat" as const,
    title: "Neuter / Spay",
    desc: "Humane sterilization & recovery.",
    icon: Scissors,
    amountLabel: "৳2,500",
    presetAmount: 2500,
    iconBg: "bg-purple-100 text-purple-600 dark:bg-purple-900/35 dark:text-purple-400",
  },
  {
    id: "other",
    fund: "general" as const,
    title: "General Rescue",
    desc: "Emergency food, transport & triage.",
    icon: Wallet,
    amountLabel: "Custom",
    presetAmount: 1500,
    iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-900/35 dark:text-rose-400",
  },
];

const IMPACT_COSTS = [
  { amount: 500, label: "1 anti-rabies & deworming kit" },
  { amount: 1000, label: "Full vaccination sponsor for 1 pet" },
  { amount: 2500, label: "Spay / neuter surgery & recovery" },
  { amount: 5000, label: "Multi-animal rescue transport & meds" },
];

const PLEDGE_KEY = "pawnir_local_pledges_v1";

export function DonateClient() {
  const [selectedOption, setSelectedOption] = useState<string>("vaccine");
  const [fund, setFund] = useState<"dog" | "cat" | "general">("general");
  const [amount, setAmount] = useState<number>(1000);
  const [donorName, setDonorName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [pledgeRef, setPledgeRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const submitPledge = async () => {
    setFormError(null);
    if (!donorName.trim() || !email.includes("@") || amount < 100) {
      const msg = "Please enter your name, a valid email, and an amount of at least 100 BDT.";
      setFormError(msg);
      throw new Error(msg);
    }

    let ref = `PLG-${Date.now().toString(36).toUpperCase()}`;
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fund,
          amountBdt: amount,
          donorName: donorName.trim(),
          email: email.trim(),
          note: note.trim() || undefined,
        }),
      });
      if (res.ok) {
        const json = (await res.json().catch(() => ({}))) as { referenceId?: string };
        if (json.referenceId) ref = json.referenceId;
      }
    } catch {
      // Offline / transient network error — keep local pledge record
    }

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitPledge().catch(() => {});
  };

  return (
    <div className="space-y-8">
      {/* Kuttawaala 2-col Mobile / 4-col Desktop Tactile Icon Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {DONATION_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = selectedOption === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedOption(opt.id);
                setFund(opt.fund);
                setAmount(opt.presetAmount);
              }}
              className={`glass-tile gpu-card flex min-w-0 flex-col items-start rounded-[24px] p-3.5 text-left transition-colors sm:rounded-[28px] sm:p-5 ${
                active
                  ? "border-emerald-600/70 bg-emerald-600/8 ring-1 ring-emerald-600/35"
                  : ""
              }`}
            >
              <span
                className={`inline-flex size-10 items-center justify-center rounded-xl sm:size-11 ${opt.iconBg}`}
              >
                <Icon className="size-5" />
              </span>
              <h2 className="mt-3 font-display text-sm font-bold leading-snug sm:text-base">{opt.title}</h2>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                {opt.desc}
              </p>
              <span className="mt-2.5 inline-flex max-w-full whitespace-nowrap rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-foreground sm:text-xs">
                {opt.amountLabel}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
        <div className="space-y-5 lg:col-span-3">
          {/* Truthfulness notice */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-foreground sm:text-sm">
            <Info className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              <span className="font-semibold">Transparent pledge coordination:</span> Online payment
              checkout is not active on this environment yet. Submitting this form records a direct
              rescue pledge so our coordinator can share verified clinic or fund instructions — no
              money is charged here.
            </p>
          </div>

          {/* Itemized Breakdown */}
          <section className="glass-tile rounded-[28px] p-5 sm:p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold">
              <ShieldCheck className="size-5 text-emerald-600" /> Itemized Care Breakdown (BDT)
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
              {IMPACT_COSTS.map((tier) => (
                <button
                  key={tier.amount}
                  type="button"
                  onClick={() => setAmount(tier.amount)}
                  className={`rounded-2xl border p-3.5 text-left transition-colors sm:p-4 ${
                    amount === tier.amount
                      ? "border-emerald-600 bg-emerald-500/10"
                      : "border-border bg-background/60 hover:bg-muted"
                  }`}
                >
                  <p className="font-display text-lg font-bold sm:text-xl">
                    ৳{tier.amount.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">{tier.label}</p>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Pledge Form */}
        <div className="lg:col-span-2">
          {pledgeRef ? (
            <div className="animate-zoom-in glass-tile rounded-[28px] border-emerald-500/35 p-7 text-center">
              <div className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/35 dark:text-emerald-400">
                <CheckCircle2 className="size-9" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold">Pledge Recorded</h2>
              <p className="mt-2 text-xs text-muted-foreground">
                Reference: <span className="font-mono font-semibold text-foreground">{pledgeRef}</span>
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Thank you for pledging ৳{amount.toLocaleString()} to the{" "}
                <span className="font-semibold capitalize text-foreground">{fund}</span> fund. No
                payment was charged online.
              </p>
              <GlassButton
                type="button"
                className="mt-6 min-h-11 w-full justify-center"
                onClick={() => setPledgeRef(null)}
              >
                Record another pledge
              </GlassButton>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="glass-tile space-y-4 rounded-[28px] p-5 sm:p-6">
              <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold">
                <Heart className="size-5 text-rose-500" /> Coordinate a Pledge
              </h2>

              <label className="block space-y-1 text-sm">
                <span className="font-medium">Pledge Amount (BDT)</span>
                <input
                  type="number"
                  min={100}
                  max={500000}
                  inputMode="numeric"
                  enterKeyHint="next"
                  autoComplete="off"
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
                />
              </label>

              <label className="block space-y-1 text-sm">
                <span className="font-medium">Your Name</span>
                <input
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
                />
              </label>

              <label className="block space-y-1 text-sm">
                <span className="font-medium">Email</span>
                <input
                  required
                  type="email"
                  inputMode="email"
                  enterKeyHint="next"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
                />
              </label>

              <label className="block space-y-1 text-sm">
                <span className="font-medium">Note (optional)</span>
                <textarea
                  rows={3}
                  inputMode="text"
                  enterKeyHint="done"
                  autoComplete="off"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Specific rescue case or district preference..."
                  className="w-full rounded-xl border border-border bg-background/80 p-3 text-base outline-none transition-[border-color,box-shadow] focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
                />
              </label>

              {formError && (
                <p
                  role="alert"
                  className="animate-slide-down text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {formError}
                </p>
              )}

              <div className="pt-1">
                <GlassActionButton
                  size="lg"
                  material="tinted"
                  pendingLabel="Recording"
                  successLabel="Recorded"
                  errorLabel="Check details"
                  resetAfter={2500}
                  onAction={submitPledge}
                  className="bg-emerald-700 text-white dark:bg-emerald-600"
                >
                  Submit Pledge
                </GlassActionButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
