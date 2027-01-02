"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from "lucide-react";
import { GlassButton, GlassTabs } from "@/components/liquid-glass";
import { toast } from "@/components/liquid-glass/glass-toast";
import { useAuth } from "@/contexts/AuthContext";

type AdminTab =
  | "overview"
  | "volunteers"
  | "reports"
  | "bookings"
  | "adoptions"
  | "donor_requests"
  | "donations"
  | "memorials"
  | "users"
  | "admin_audit_logs";

type RecordRow = Record<string, unknown> & { id: string };

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "volunteers", label: "Volunteers" },
  { id: "reports", label: "SOS Reports" },
  { id: "bookings", label: "Bookings" },
  { id: "adoptions", label: "Adoptions" },
  { id: "donor_requests", label: "Donors" },
  { id: "donations", label: "Pledges" },
  { id: "memorials", label: "Memorials" },
  { id: "users", label: "Users" },
  { id: "admin_audit_logs", label: "Audit Logs" },
];

const DELETABLE = new Set([
  "volunteers",
  "reports",
  "adoptions",
  "donor_requests",
  "donations",
  "memorials",
]);

function str(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v);
}

function formatDate(v: unknown): string {
  if (!v) return "—";
  const d = new Date(String(v));
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function badgeClass(status: string): string {
  const s = status.toLowerCase();
  if (["approved", "confirmed", "reunited", "completed", "verified", "admin", "true"].includes(s)) {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300";
  }
  if (["rejected", "declined", "cancelled", "closed", "false"].includes(s)) {
    return "border-border bg-muted text-muted-foreground";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300";
}

export function AdminConsoleClient() {
  const {
    user,
    isAdmin,
    adminChecked,
    firebaseAdminReady,
    isConfigured,
    signInWithGoogle,
    signOut,
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [seedStats, setSeedStats] = useState<Record<string, number>>({});
  const [recentAudit, setRecentAudit] = useState<RecordRow[]>([]);
  const [rows, setRows] = useState<RecordRow[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTabData = useCallback(
    async (targetTab: AdminTab) => {
      if (!user || !isAdmin) return;
      setLoading(true);
      setErrorMsg(null);
      try {
        const token = await user.getIdToken();
        const res = await fetch(
          `/api/admin/data?collection=${encodeURIComponent(targetTab)}&limit=80`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          },
        );
        const json = (await res.json().catch(() => ({}))) as {
          error?: string;
          counts?: Record<string, number>;
          seedStats?: Record<string, number>;
          recentAudit?: RecordRow[];
          items?: RecordRow[];
        };
        if (!res.ok) {
          setErrorMsg(json.error || "Could not load admin data.");
          return;
        }
        if (targetTab === "overview") {
          setCounts(json.counts ?? {});
          setSeedStats(json.seedStats ?? {});
          setRecentAudit(json.recentAudit ?? []);
        } else {
          setRows(Array.isArray(json.items) ? json.items : []);
        }
      } catch {
        setErrorMsg("Network error while loading admin data.");
      } finally {
        setLoading(false);
      }
    },
    [user, isAdmin],
  );

  useEffect(() => {
    if (!user || !isAdmin) return;
    let cancelled = false;
    void user
      .getIdToken()
      .then((token) =>
        fetch(`/api/admin/data?collection=${encodeURIComponent(tab)}&limit=80`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }).then(async (res) => ({
          ok: res.ok,
          json: (await res.json().catch(() => ({}))) as {
            error?: string;
            counts?: Record<string, number>;
            seedStats?: Record<string, number>;
            recentAudit?: RecordRow[];
            items?: RecordRow[];
          },
        })),
      )
      .then(({ ok, json }) => {
        if (cancelled) return;
        if (!ok) {
          setErrorMsg(json.error || "Could not load admin data.");
          setLoading(false);
          return;
        }
        setErrorMsg(null);
        if (tab === "overview") {
          setCounts(json.counts ?? {});
          setSeedStats(json.seedStats ?? {});
          setRecentAudit(json.recentAudit ?? []);
        } else {
          setRows(Array.isArray(json.items) ? json.items : []);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg("Network error while loading admin data.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, tab]);

  const handleUpdate = async (
    collection: AdminTab,
    id: string,
    patch: { status?: string; approved?: boolean; role?: "admin" | "member" },
  ) => {
    if (!user) return;
    setBusyId(id);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/records", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ collection, id, ...patch }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || "Update failed.");
        return;
      }
      toast.success("Record updated & logged");
      await loadTabData(collection);
    } catch {
      toast.error("Network error while updating record.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (collection: AdminTab, id: string) => {
    if (!user || !window.confirm(`Delete ${collection}/${id} permanently? This action is audited.`)) {
      return;
    }
    setBusyId(id);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/records", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ collection, id, reason: "Admin console cleanup" }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || "Delete failed.");
        return;
      }
      toast.success("Record deleted & audited");
      await loadTabData(collection);
    } catch {
      toast.error("Network error while deleting record.");
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenAdoptionPdf = async (id: string) => {
    if (!user) return;
    setBusyId(id);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/adoptions/${encodeURIComponent(id)}/pdf`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        toast.error(json.error || "Could not open adoption PDF.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) {
        const a = document.createElement("a");
        a.href = url;
        a.download = `pawnir-adoption-${id}.pdf`;
        a.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      toast.error("Network error while opening PDF.");
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = async (collection: string, format: "csv" | "json") => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const res = await fetch(
        `/api/admin/export?collection=${encodeURIComponent(collection)}&format=${format}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) {
        toast.error("Export failed. Please verify admin access and retry.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `pawnir-${collection}-${new Date().toISOString().slice(0, 10)}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${format.toUpperCase()} export`);
    } catch {
      toast.error("Network error during export.");
    }
  };

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(q));
  }, [rows, search]);

  // Gate 1: Signed out
  if (!user) {
    return (
      <div className="max-w-xl space-y-5">
        <div className="flex items-start gap-3 rounded-3xl border border-rose-500/30 bg-rose-500/5 p-6">
          <ShieldOff className="mt-0.5 size-6 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <h2 className="font-display text-lg font-bold">Restricted Admin Console</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Sign in with your authorized administrator Google account to manage volunteers, SOS reports, bookings, adoptions, pledges, and CSV/JSON backups. Zero records are exposed while signed out.
            </p>
          </div>
        </div>
        {!isConfigured && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              <strong>Cloud setup pending:</strong> Add <code>NEXT_PUBLIC_FIREBASE_*</code> keys for{" "}
              <code>pawnir-99</code> in Cloudflare Workers environment variables to enable Google Sign-In.
            </p>
          </div>
        )}
        <GlassButton
          type="button"
          material="tinted"
          onClick={() => void signInWithGoogle()}
          className="min-h-12 bg-foreground px-6 text-background hover:opacity-90"
        >
          <LogIn className="size-4" /> Continue with Google
        </GlassButton>
      </div>
    );
  }

  // Gate 2: Checking role
  if (!adminChecked) {
    return (
      <div className="glass-tile flex items-center gap-3 rounded-3xl p-6 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        Verifying administrator permissions on the server…
      </div>
    );
  }

  // Gate 3: Admin SDK not configured on server
  if (!firebaseAdminReady) {
    return (
      <div className="max-w-2xl space-y-4 rounded-3xl border border-amber-500/35 bg-amber-500/8 p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-6 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <h2 className="font-display text-lg font-bold">Connect Cloudflare Server Credentials</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Signed in as <strong>{user.email}</strong>. To unlock live Firestore queues and exports on{" "}
              <code>pawnir-99</code>, add these 4 server-only secrets in Cloudflare Workers:
            </p>
          </div>
        </div>
        <ul className="space-y-1 rounded-2xl border border-border/70 bg-background/80 p-4 font-mono text-xs">
          <li>FIREBASE_ADMIN_PROJECT_ID=pawnir-99</li>
          <li>FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-...@pawnir-99.iam.gserviceaccount.com</li>
          <li>FIREBASE_ADMIN_PRIVATE_KEY=&quot;-----BEGIN PRIVATE KEY-----...&quot;</li>
          <li>ADMIN_EMAILS=myselfrezaul@gmail.com</li>
        </ul>
        <GlassButton type="button" onClick={() => void signOut()} className="min-h-10 px-4 text-xs">
          <LogOut className="size-3.5" /> Sign Out
        </GlassButton>
      </div>
    );
  }

  // Gate 4: Signed in but NOT an admin
  if (!isAdmin) {
    return (
      <div className="max-w-xl space-y-4 rounded-3xl border border-rose-500/35 bg-rose-500/5 p-6">
        <div className="flex items-start gap-3">
          <ShieldOff className="mt-0.5 size-6 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <h2 className="font-display text-lg font-bold">403 — Access Denied</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              <strong>{user.email}</strong> does not have administrator permissions for PawNir. Contact the platform owner if you should have coordinator access.
            </p>
          </div>
        </div>
        <GlassButton type="button" onClick={() => void signOut()} className="min-h-10 px-4 text-xs">
          <LogOut className="size-3.5" /> Sign Out
        </GlassButton>
      </div>
    );
  }

  // Gate 5: Verified Admin Console
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/6 px-4 py-3 sm:px-5">
        <div className="inline-flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <span className="truncate">{user.email}</span>
          <span className="rounded-full bg-emerald-600/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
            Admin
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadTabData(tab)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold hover:bg-muted"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleExport("all", "json")}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-semibold text-background hover:opacity-90"
          >
            <Download className="size-3.5" /> Backup All (JSON)
          </button>
        </div>
      </div>

      <div className="scrollbar-none max-w-full overflow-x-auto pb-1">
        <GlassTabs<AdminTab>
          aria-label="Admin console sections"
          value={tab}
          onValueChange={(v) => {
            setTab(v);
            setSearch("");
          }}
          options={TABS.map((t) => ({ value: t.id, label: t.label }))}
        />
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {errorMsg}
        </p>
      )}

      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              { label: "Volunteers", value: counts.volunteers ?? 0, sub: "Applications" },
              { label: "SOS Reports", value: counts.reports ?? 0, sub: "Lost/Found/Injured" },
              { label: "Vet Bookings", value: counts.bookings ?? 0, sub: "Appointments" },
              { label: "Adoptions", value: counts.adoptions ?? 0, sub: "Applications" },
              { label: "Donor Requests", value: counts.donor_requests ?? 0, sub: "Consent relays" },
              { label: "Pledges", value: counts.donations ?? 0, sub: "Donations" },
              { label: "Members", value: counts.users ?? 0, sub: "Firestore accounts" },
              { label: "Directory Seeds", value: seedStats.vets ?? 145, sub: `${seedStats.fosters ?? 62} shelters` },
            ].map((stat) => (
              <div key={stat.label} className="glass-tile gpu-card rounded-2xl p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-1.5 font-display text-2xl font-bold tabular-nums">{stat.value}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{stat.sub}</p>
              </div>
            ))}
          </div>

          <div className="glass-tile rounded-3xl p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold">Recent Audit Activity</h3>
            {recentAudit.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No audit events recorded yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border/60 text-sm">
                {recentAudit.map((entry) => (
                  <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span>
                      <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {str(entry.action)}
                      </span>{" "}
                      — {str(entry.summary)}
                    </span>
                    <span className="text-xs text-muted-foreground">{formatDate(entry.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${tab.replace("_", " ")}…`}
                className="min-h-10 w-full rounded-full border border-border bg-surface pl-10 pr-4 text-sm outline-none focus:border-foreground/40"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleExport(tab, "csv")}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-semibold hover:bg-muted"
              >
                <Download className="size-3.5" /> Export CSV (Sheets)
              </button>
              <button
                type="button"
                onClick={() => void handleExport(tab, "json")}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-semibold hover:bg-muted"
              >
                JSON
              </button>
            </div>
          </div>

          {loading ? (
            <div className="glass-tile flex items-center gap-2 rounded-2xl p-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Loading {tab.replace("_", " ")}…
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="glass-tile rounded-2xl p-8 text-center text-sm text-muted-foreground">
              No records found in <code>{tab}</code> yet.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRows.map((row) => {
                const statusVal =
                  tab === "memorials"
                    ? row.approved === true
                      ? "approved"
                      : "pending"
                    : tab === "users"
                      ? str(row.role || "member")
                      : str(row.status || "open");
                return (
                  <article key={row.id} className="glass-tile rounded-2xl p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display font-bold">
                            {str(
                              row.name ||
                                row.displayName ||
                                row.applicantName ||
                                row.donorName ||
                                row.title ||
                                row.petName ||
                                row.action ||
                                row.id,
                            )}
                          </p>
                          <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${badgeClass(statusVal)}`}>
                            {statusVal}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {formatDate(row.createdAt)}
                          </span>
                        </div>

                        <p className="text-xs text-muted-foreground">
                          {tab === "volunteers" &&
                            `${str(row.role)} · ${str(row.area)} · ${str(row.email)} · ${str(row.phone)}`}
                          {tab === "reports" &&
                            `${str(row.type)} ${str(row.species)} · ${str(row.area)}, ${str(row.city)} · Contact: ${str(row.contactName)} ${str(row.contactPhone)}`}
                          {tab === "bookings" &&
                            `${str(row.vetName)} (${str(row.date)} ${str(row.time)}) · ${str(row.mode)} · ${str(row.fee)} BDT`}
                          {tab === "adoptions" &&
                            `Pet: ${str(row.animalId)} · ${str(row.area)} · ${str(row.phone)} · Netted: ${String(row.hasNettedWindows ?? "n/a")}`}
                          {tab === "donor_requests" &&
                            `Donor ${str(row.donorId)} · ${str(row.neededBloodType)} · ${str(row.urgency)} · ${str(row.clinicArea)}`}
                          {tab === "donations" &&
                            `${str(row.amountBdt)} BDT · Fund: ${str(row.fund)} · ${str(row.email)}`}
                          {tab === "memorials" && `${str(row.species)} · ${str(row.years)}`}
                          {tab === "users" && `${str(row.email)} · ${str(row.district || row.area)} · ${str(row.points ?? 0)} pts`}
                          {tab === "admin_audit_logs" &&
                            `${str(row.actorEmail || row.actorUid)} · ${str(row.targetCollection)}/${str(row.targetId)}`}
                        </p>

                        {(row.message || row.summary || row.notes || row.description || row.note) ? (
                          <p className="line-clamp-2 text-xs text-foreground/80">
                            {str(row.message || row.summary || row.notes || row.description || row.note)}
                          </p>
                        ) : null}
                      </div>

                      {/* Moderation Controls */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tab === "volunteers" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("volunteers", row.id, { status: "approved" })}
                              className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("volunteers", row.id, { status: "contacted" })}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              Contacted
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("volunteers", row.id, { status: "rejected" })}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {tab === "reports" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("reports", row.id, { status: "reunited" })}
                              className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Reunited
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("reports", row.id, { status: "closed" })}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              Close
                            </button>
                          </>
                        )}
                        {tab === "bookings" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("bookings", row.id, { status: "confirmed" })}
                              className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("bookings", row.id, { status: "completed" })}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("bookings", row.id, { status: "declined" })}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {tab === "adoptions" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleOpenAdoptionPdf(row.id)}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              PDF
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("adoptions", row.id, { status: "approved" })}
                              className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("adoptions", row.id, { status: "declined" })}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {tab === "donor_requests" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("donor_requests", row.id, { status: "relayed" })}
                              className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Relayed
                            </button>
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => void handleUpdate("donor_requests", row.id, { status: "completed" })}
                              className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                            >
                              Done
                            </button>
                          </>
                        )}
                        {tab === "donations" && (
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() => void handleUpdate("donations", row.id, { status: "verified" })}
                            className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                          >
                            Verify Pledge
                          </button>
                        )}
                        {tab === "memorials" && (
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() =>
                              void handleUpdate("memorials", row.id, { approved: row.approved !== true })
                            }
                            className="rounded-full bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                          >
                            {row.approved === true ? "Unpublish" : "Approve"}
                          </button>
                        )}
                        {tab === "users" && row.id !== user.uid && (
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() =>
                              void handleUpdate("users", row.id, {
                                role: row.role === "admin" ? "member" : "admin",
                              })
                            }
                            className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                          >
                            {row.role === "admin" ? "Demote" : "Make Admin"}
                          </button>
                        )}
                        {DELETABLE.has(tab) && (
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            aria-label={`Delete ${row.id}`}
                            onClick={() => void handleDelete(tab, row.id)}
                            className="inline-flex size-8 items-center justify-center rounded-full border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
