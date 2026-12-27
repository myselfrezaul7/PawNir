"use client";

import { useEffect, useState } from "react";
import { GlassCard, GlassCounter } from "@/components/liquid-glass";
import { useLanguage } from "@/contexts/LanguageContext";
import { ANIMALS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { LOST_REPORTS } from "@/data/lost-reports";
import { VET_STATS } from "@/data/vets";

type PulseCounts = {
  vets: number;
  rescues: number;
  donors: number;
  adoptions: number;
  districts: number;
};

const SEED_COUNTS: PulseCounts = {
  vets: VET_STATS.totalClinics,
  rescues: LOST_REPORTS.filter((r) => r.status === "open").length,
  donors: BLOOD_DONORS.length,
  adoptions: ANIMALS.filter((a) => a.status === "open").length,
  districts: VET_STATS.districtsCovered,
};

type CountResult = PromiseSettledResult<{ data(): { count: number } }>;

/** Returns the live count only when it is a positive, finite number; otherwise null so the verified seed stays visible. */
function positiveCount(result: CountResult): number | null {
  if (result.status !== "fulfilled") return null;
  const count = result.value.data().count;
  return typeof count === "number" && Number.isFinite(count) && count > 0 ? count : null;
}

export function PulseSnapshot() {
  const { t } = useLanguage();
  const [counts, setCounts] = useState<PulseCounts>(SEED_COUNTS);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadPulse() {
      try {
        const [{ getFirebaseDb }, fs] = await Promise.all([
          import("@/lib/firebase"),
          import("firebase/firestore"),
        ]);
        const db = getFirebaseDb();
        if (!db) return;

        const { collection, getCountFromServer, query, where } = fs;

        const [vetsResult, rescuesResult, donorsResult, adoptionsResult] =
          await Promise.allSettled([
            getCountFromServer(collection(db, "vets")),
            getCountFromServer(query(collection(db, "reports"), where("status", "==", "open"))),
            getCountFromServer(collection(db, "blood_donors")),
            getCountFromServer(query(collection(db, "animals"), where("status", "==", "open"))),
          ]);

        if (cancelled) return;

        const liveVets = positiveCount(vetsResult);
        const liveRescues = positiveCount(rescuesResult);
        const liveDonors = positiveCount(donorsResult);
        const liveAdoptions = positiveCount(adoptionsResult);

        const anyLive =
          liveVets !== null ||
          liveRescues !== null ||
          liveDonors !== null ||
          liveAdoptions !== null;

        if (!anyLive) return;

        setLive(true);
        setCounts((prev) => ({
          ...prev,
          vets: liveVets ?? prev.vets,
          rescues: liveRescues ?? prev.rescues,
          donors: liveDonors ?? prev.donors,
          adoptions: liveAdoptions ?? prev.adoptions,
        }));
      } catch {
        // Firebase unconfigured, offline, or queries denied: keep the verified local snapshot.
      }
    }

    void loadPulse();

    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    { key: "vets", label: t.pulse.vets, sub: t.pulse.vetsSub, count: counts.vets },
    { key: "rescues", label: t.pulse.rescues, sub: t.pulse.rescuesSub, count: counts.rescues },
    { key: "donors", label: t.pulse.donors, sub: t.pulse.donorsSub, count: counts.donors },
    { key: "adoptions", label: t.pulse.adoptions, sub: t.pulse.adoptionsSub, count: counts.adoptions },
    { key: "districts", label: t.pulse.districts, sub: t.pulse.districtsSub, count: counts.districts },
  ];

  return (
    <section aria-labelledby="pulse-heading" className="mt-12 min-w-0 sm:mt-16">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t.pulse.eyebrow}
          </p>
          <h2
            id="pulse-heading"
            className="mt-1.5 break-words font-display text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {t.pulse.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t.pulse.subtitle}
          </p>
        </div>

        <span
          role="status"
          className="inline-flex w-fit max-w-full shrink-0 items-center gap-2 rounded-full border border-border/70 bg-surface px-3 py-1.5 text-xs font-semibold leading-snug text-foreground"
        >
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 rounded-full ${
              live ? "animate-pulse bg-emerald-500" : "bg-amber-500"
            }`}
          />
          <span className="min-w-0 break-words">
            {live ? t.pulse.liveLabel : t.pulse.snapshotLabel}
          </span>
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => (
          <GlassCard
            key={card.key}
            className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-border/70 p-4"
          >
            <p className="break-words text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {card.label}
            </p>
            <div className="mt-2 min-w-0">
              <GlassCounter
                value={card.count}
                className="font-display text-3xl font-bold tabular-nums"
              />
            </div>
            <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">
              {card.sub}
            </p>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}

export default PulseSnapshot;
