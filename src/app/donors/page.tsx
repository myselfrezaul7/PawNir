import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { DonorsClient } from "@/components/donors/DonorsClient";

export const metadata: Metadata = {
  title: "Blood Donor Registry",
  description:
    "Bangladesh's privacy-first canine (DEA 1.1) and feline (A/B/AB) blood donor registry with compatibility matching and consent-mediated requests.",
  alternates: { canonical: "https://pawnir.com/donors" },
};

export default function DonorsPage() {
  return (
    <PageShell>
      <div className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">
          Emergency Life-Saving Network
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Blood Donor Registry
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Match compatible canine (DEA 1.1) and feline (Type A/B/AB) donors across Bangladesh without exposing personal phone numbers.
        </p>
      </div>
      <DonorsClient />
    </PageShell>
  );
}
