import type { Metadata } from "next";
import { Phone, WifiOff } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";

export const metadata: Metadata = {
  title: "Offline — Emergency Help",
  description: "You are offline. Call the official DLS veterinary helpline 16358 for emergencies.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-lg rounded-3xl border border-border/70 bg-card/80 p-8 text-center">
        <WifiOff className="mx-auto size-10 text-amber-500" />
        <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
          You appear to be offline
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Check your mobile data or Wi-Fi connection to reload live rescue alerts and vet maps. For urgent animal emergencies in Bangladesh, you can still dial the national veterinary helpline directly.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <GlassLinkButton
            href="tel:16358"
            material="tinted"
            className="min-h-11 justify-center bg-emerald-700 text-white hover:bg-emerald-800"
          >
            <Phone className="size-4" /> Call DLS 16358
          </GlassLinkButton>
          <GlassLinkButton href="/" className="min-h-11 justify-center">
            Retry Home
          </GlassLinkButton>
        </div>
      </div>
    </PageShell>
  );
}
