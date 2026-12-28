"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";

const ROLES = [
  { value: "rescue", label: "Field Rescue & First Aid" },
  { value: "transport", label: "Emergency Vet Transport" },
  { value: "foster", label: "Short-Term Foster Care" },
  { value: "media", label: "Photography & Adoption Stories" },
  { value: "events", label: "Vaccination & Awareness Drives" },
  { value: "general", label: "Community Moderation & General Help" },
] as const;

export function VolunteerFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<string>("rescue");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFormError(null);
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
      const json = await res.json();
      if (!res.ok) {
        setFormError(json?.error || "Could not submit your application.");
        return;
      }
      setRefId(json.referenceId || "VOL-OK");
    } catch {
      setFormError("Network error while submitting form.");
    } finally {
      setSubmitting(false);
    }
  };

  if (refId) {
    return (
      <div className="gpu-card max-w-xl rounded-3xl border border-emerald-500/30 bg-card/80 p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-emerald-500" />
        <h2 className="mt-4 font-display text-2xl font-bold">Welcome to the Rescue Squad</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Reference ID: <span className="font-mono font-semibold text-foreground">{refId}</span>
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Thank you for stepping up for Bangladesh&apos;s street dogs and cats. Our coordinators will follow up with onboarding details.
        </p>
        <GlassButton type="button" className="mt-6 min-h-11 px-6" onClick={() => setRefId(null)}>
          Submit another response
        </GlassButton>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="gpu-card max-w-xl space-y-4 rounded-3xl border border-border/70 bg-card/80 p-6 sm:p-8"
    >
      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">Full Name</span>
        <input
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium">Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
          />
        </label>
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium">Phone (private)</span>
          <input
            required
            minLength={6}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
          />
        </label>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">Preferred Role</span>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-border bg-background/80 px-3.5 text-sm"
        >
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">District / Availability (optional)</span>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us your area, preferred days, or rescue experience..."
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
        disabled={submitting}
        className="min-h-12 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800"
      >
        {submitting ? "Submitting..." : "Join the Rescue Squad"}
      </GlassButton>
    </form>
  );
}
