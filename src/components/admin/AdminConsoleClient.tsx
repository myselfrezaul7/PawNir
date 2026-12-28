"use client";

import { useState } from "react";
import type { User } from "firebase/auth";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { AuthStatusPanel } from "@/components/account/AuthStatusPanel";
import {
  GlassBadge,
  GlassButton,
  GlassTabs,
} from "@/components/liquid-glass";
import { ANIMALS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { FOSTERS } from "@/data/fosters";
import { LOST_REPORTS } from "@/data/lost-reports";
import { VETS } from "@/data/vets";
import { AuditService } from "@/services/AuditService";

type AdminTab =
  | "overview"
  | "vets"
  | "animals"
  | "donors"
  | "fosters"
  | "reports"
  | "audit";

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "vets", label: `Vets (${VETS.length})` },
  { id: "animals", label: `Animals (${ANIMALS.length})` },
  { id: "donors", label: `Donors (${BLOOD_DONORS.length})` },
  { id: "fosters", label: `Fosters (${FOSTERS.length})` },
  { id: "reports", label: `Reports (${LOST_REPORTS.length})` },
  { id: "audit", label: "Audit Logs" },
];

export function AdminConsoleClient() {
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [auditEntries, setAuditEntries] = useState<
    Array<{ id: string; action: string; targetCollection: string; summary: string; at: string }>
  >([]);

  const recordAudit = async (action: string, targetCollection: string, targetId: string, summary: string) => {
    if (!user) return;
    await AuditService.logAdminAction({
      actorUid: user.uid,
      action,
      targetCollection,
      targetId,
      summary,
    });
    try {
      const token = await user.getIdToken();
      await fetch("/api/admin/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, targetCollection, targetId, summary }),
      });
    } catch {
      // Server route enforces role checks; UI reflects local audit note only when signed in
    }
    setAuditEntries((prev) => [
      { id: `${Date.now()}`, action, targetCollection, summary, at: new Date().toLocaleTimeString() },
      ...prev,
    ]);
  };

  if (!user) {
    return (
      <div className="max-w-xl space-y-6">
        <div className="flex items-start gap-3 rounded-3xl border border-rose-500/30 bg-rose-500/5 p-6">
          <ShieldOff className="mt-0.5 size-6 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <h2 className="font-display text-lg font-bold">Restricted Admin Console</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Sign in with an authorized administrator Google account to access moderation queues, verified directories, and audit logs. No records are displayed while signed out.
            </p>
          </div>
        </div>
        <AuthStatusPanel onUserChange={setUser} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 px-5 py-3">
        <div className="inline-flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="size-4 text-emerald-600" />
          <span>Signed in as {user.email}</span>
        </div>
        <GlassBadge>Audit logging active</GlassBadge>
      </div>

      <div className="max-w-full overflow-x-auto pb-1">
        <GlassTabs
          aria-label="Admin console sections"
          value={tab}
          onValueChange={(v) => setTab(v as AdminTab)}
          options={TABS.map((t) => ({ value: t.id, label: t.label }))}
        />
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Verified Vets", value: VETS.length },
            { label: "Adoptable Pets", value: ANIMALS.length },
            { label: "Blood Donors", value: BLOOD_DONORS.length },
            { label: "Foster Homes", value: FOSTERS.length },
            { label: "Lost & Found", value: LOST_REPORTS.length },
            { label: "Bookings Queue", value: "Firestore" },
            { label: "Volunteers Queue", value: "API" },
            { label: "Audit Events", value: auditEntries.length },
          ].map((stat) => (
            <div key={stat.label} className="gpu-card rounded-2xl border border-border/70 bg-card/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-2 font-display text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "vets" && (
        <div className="space-y-3">
          {VETS.slice(0, 12).map((v) => (
            <div
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/80 p-4 text-sm"
            >
              <div>
                <p className="font-semibold">{v.name}</p>
                <p className="text-xs text-muted-foreground">
                  {v.district}, {v.division} · {v.usesHelpline ? "DLS 16358" : v.phone}
                </p>
              </div>
              <GlassButton
                type="button"
                className="min-h-9 px-4 text-xs"
                onClick={() => void recordAudit("verify_vet", "vets", v.id, `Checked listing ${v.name}`)}
              >
                Log Verification
              </GlassButton>
            </div>
          ))}
        </div>
      )}

      {tab === "animals" && (
        <div className="space-y-3">
          {ANIMALS.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/80 p-4 text-sm"
            >
              <div>
                <p className="font-semibold">{a.name}</p>
                <p className="text-xs text-muted-foreground">
                  {a.species} · {a.area}
                </p>
              </div>
              <GlassButton
                type="button"
                className="min-h-9 px-4 text-xs"
                onClick={() =>
                  void recordAudit("review_animal", "animals", a.id, `Reviewed adoption profile ${a.name}`)
                }
              >
                Approve & Log
              </GlassButton>
            </div>
          ))}
        </div>
      )}

      {tab === "donors" && (
        <div className="space-y-3">
          {BLOOD_DONORS.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/80 p-4 text-sm"
            >
              <div>
                <p className="font-semibold">
                  {d.petName} ({d.bloodType})
                </p>
                <p className="text-xs text-muted-foreground">
                  {d.species} · {d.area}, {d.city} · Phone hidden
                </p>
              </div>
              <GlassBadge>{d.available ? "Available" : "Resting"}</GlassBadge>
            </div>
          ))}
        </div>
      )}

      {tab === "fosters" && (
        <div className="space-y-3">
          {FOSTERS.map((f) => (
            <div
              key={f.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/80 p-4 text-sm"
            >
              <div>
                <p className="font-semibold">{f.name}</p>
                <p className="text-xs text-muted-foreground">
                  {f.area}, {f.city} · {f.capacity}
                </p>
              </div>
              <GlassBadge>{f.verified ? "Verified" : "Pending"}</GlassBadge>
            </div>
          ))}
        </div>
      )}

      {tab === "reports" && (
        <div className="space-y-3">
          {LOST_REPORTS.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/80 p-4 text-sm"
            >
              <div>
                <p className="font-semibold">{r.title}</p>
                <p className="text-xs text-muted-foreground">
                  {r.type} · {r.species} · {r.area}, {r.city}
                </p>
              </div>
              <GlassBadge>{r.status}</GlassBadge>
            </div>
          ))}
        </div>
      )}

      {tab === "audit" && (
        <div className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-6">
          {auditEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No audit events recorded in this session yet. Actions logged here also post to `/api/admin/audit`.
            </p>
          ) : (
            <ul className="divide-y divide-border/60 text-sm">
              {auditEntries.map((entry) => (
                <li key={entry.id} className="py-3">
                  <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {entry.action}
                  </span>{" "}
                  <span className="text-muted-foreground">({entry.targetCollection})</span> — {entry.summary}{" "}
                  <span className="text-xs text-muted-foreground">· {entry.at}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
