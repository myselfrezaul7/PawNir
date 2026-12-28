import type { Metadata } from "next";
import { MapPin, Phone, WifiOff } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { VETS, type VetClinic } from "@/data/vets";

export const metadata: Metadata = {
  title: "Offline — Emergency Help",
  description:
    "You are offline. Call the official DLS veterinary helpline 16358 or reach verified 24/7 emergency veterinary clinics across Bangladesh.",
  robots: { index: false, follow: false },
};

// Curated static emergency subset across major divisions using ONLY verified real clinic numbers
function getOfflineEmergencyClinics(): VetClinic[] {
  const seenDivisions = new Set<string>();
  const picked: VetClinic[] = [];

  const candidates = [
    ...VETS.filter((v) => v.emergency24h && !v.usesHelpline),
    ...VETS.filter((v) => v.type === "University" && !v.usesHelpline),
  ];

  for (const clinic of candidates) {
    if (picked.length >= 6) break;
    if (seenDivisions.has(clinic.division)) continue;
    seenDivisions.add(clinic.division);
    picked.push(clinic);
  }

  // Fill remaining slots up to 6 with extra verified 24/7 emergency clinics
  if (picked.length < 6) {
    for (const clinic of candidates) {
      if (picked.length >= 6) break;
      if (picked.some((p) => p.id === clinic.id)) continue;
      picked.push(clinic);
    }
  }

  return picked;
}

export default function OfflinePage() {
  const emergencyClinics = getOfflineEmergencyClinics();

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="glass-tile rounded-3xl p-6 text-center sm:p-8">
          <WifiOff className="mx-auto size-10 text-amber-500" />
          <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
            You appear to be offline
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Check your mobile data or Wi-Fi connection to reload live rescue alerts and vet maps.
            For urgent animal emergencies in Bangladesh, you can still dial the national veterinary
            helpline or verified emergency clinics saved below.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <GlassLinkButton
              href="tel:16358"
              material="tinted"
              className="min-h-11 justify-center bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              <Phone className="size-4" /> Call DLS 16358
            </GlassLinkButton>
            <GlassLinkButton href="/" className="min-h-11 justify-center">
              Retry Home
            </GlassLinkButton>
          </div>
        </div>

        <section className="space-y-3" aria-labelledby="offline-clinics-heading">
          <h2
            id="offline-clinics-heading"
            className="font-display text-lg font-bold tracking-tight sm:text-xl"
          >
            Saved Emergency &amp; University Vet Numbers
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            {emergencyClinics.map((clinic) => (
              <div
                key={clinic.id}
                className="glass-tile flex flex-col justify-between rounded-2xl p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold">
                      <MapPin className="size-2.5 text-emerald-600 dark:text-emerald-400" />
                      {clinic.district}
                    </span>
                    {clinic.emergency24h && (
                      <span className="rounded-full border border-rose-200/80 bg-rose-50/90 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                        24/7
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold leading-snug">
                    {clinic.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{clinic.address}</p>
                </div>
                <a
                  href={`tel:${clinic.phone.replace(/[^\d+]/g, "")}`}
                  className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  <Phone className="size-3.5" /> Call {clinic.phone}
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
