"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Droplets, Heart, MapPin, Stethoscope } from "lucide-react";
import { AuthStatusPanel } from "@/components/account/AuthStatusPanel";

interface LocalPledge {
  ref: string;
  fund: string;
  amount: number;
  createdAt: string;
}

function readJsonArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function DashboardClient() {
  const [pledges] = useState<LocalPledge[]>(() => readJsonArray<LocalPledge>("pawnir_local_pledges_v1"));
  const [localDonorCount] = useState<number>(() => readJsonArray("pawnir_local_donors_v1").length);
  const [localTributeCount] = useState<number>(() => readJsonArray("pawnir_memorial_tributes_v1").length);

  const quickLinks = [
    { href: "/vets", label: "64-District Vets", icon: Stethoscope },
    { href: "/adopt", label: "Adopt a Companion", icon: Heart },
    { href: "/donors", label: "Blood Donors", icon: Droplets },
    { href: "/report", label: "Report Emergency", icon: MapPin },
  ];

  return (
    <div className="space-y-8">
      <AuthStatusPanel />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Saved Pledges
          </p>
          <p className="mt-2 font-display text-3xl font-bold">{pledges.length}</p>
        </div>
        <div className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Local Donor Pets
          </p>
          <p className="mt-2 font-display text-3xl font-bold">{localDonorCount}</p>
        </div>
        <div className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Memorial Tributes
          </p>
          <p className="mt-2 font-display text-3xl font-bold">{localTributeCount}</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="gpu-card flex min-h-14 items-center justify-between rounded-2xl border border-border/70 bg-card/80 px-5 text-sm font-semibold hover:border-emerald-500/50"
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon className="size-4 text-emerald-600" />
                {label}
              </span>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </section>

      {pledges.length > 0 && (
        <section className="gpu-card rounded-3xl border border-border/70 bg-card/80 p-6">
          <h2 className="font-display text-lg font-bold">Recent Pledges (This Browser)</h2>
          <div className="mt-4 divide-y divide-border/60 text-sm">
            {pledges.slice(0, 5).map((p) => (
              <div key={p.ref} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <span className="font-mono text-xs font-semibold">{p.ref}</span>
                  <span className="ml-2 capitalize text-muted-foreground">{p.fund} fund</span>
                </div>
                <span className="font-semibold">৳{Number(p.amount).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
