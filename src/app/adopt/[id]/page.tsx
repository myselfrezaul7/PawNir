import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bird, Cat, CheckCircle2, Dog, FileText, MapPin, Rabbit } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { AdoptionApplyDialog } from "@/components/adopt/AdoptionApplyDialog";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { ShareButton } from "@/components/shared/ShareButton";
import { ANIMALS } from "@/data/animals";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";

export function generateStaticParams() {
  return ANIMALS.map((pet) => ({ id: pet.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const pet = ANIMALS.find((a) => a.id === id);
  if (!pet) return { title: "Pet Not Found" };
  return {
    title: `Adopt ${pet.name} — ${pet.breed} in ${pet.area}`,
    description: pet.description,
    alternates: { canonical: `https://pawnir.com/adopt/${pet.id}` },
    openGraph: {
      title: `Adopt ${pet.name} on PawNir`,
      description: `${pet.breed} · ${pet.age} · ${pet.area}. Free responsible adoption.`,
      url: `https://pawnir.com/adopt/${pet.id}`,
      images: [SITE_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `Adopt ${pet.name} on PawNir`,
      description: `${pet.breed} · ${pet.age} · ${pet.area}. Free responsible adoption.`,
      images: [SITE_TWITTER_IMAGE],
    },
  };
}

export default async function AdoptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pet = ANIMALS.find((a) => a.id === id);
  if (!pet) notFound();

  return (
    <PageShell>
      <Link
        href="/adopt"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to Adoption Hub
      </Link>

      <article className="mt-6 max-w-3xl rounded-3xl border border-border/80 bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-semibold capitalize">
            {pet.species === "dog" ? (
              <Dog className="size-3.5" />
            ) : pet.species === "cat" ? (
              <Cat className="size-3.5" />
            ) : pet.species === "rabbit" ? (
              <Rabbit className="size-3.5" />
            ) : (
              <Bird className="size-3.5" />
            )}
            {pet.species}
          </span>
          <span className="rounded-full bg-emerald-600/12 px-3 py-1 text-xs font-semibold capitalize text-emerald-700 dark:text-emerald-300">
            {pet.status} for adoption
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Meet {pet.name}
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>{pet.breed}</span>
          <span>· {pet.age}</span>
          <span>· {pet.gender}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" /> {pet.area}
          </span>
        </p>

        <p className="mt-6 text-base leading-relaxed text-foreground/90">{pet.description}</p>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-border/60 pt-5 text-sm text-muted-foreground">
          {pet.vaccinated && (
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-600" /> Vaccinated
            </span>
          )}
          {pet.neutered && (
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-600" /> Neutered
            </span>
          )}
          {pet.indoorOnly && (
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-600" /> Indoor only
            </span>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <AdoptionApplyDialog animalId={pet.id} animalName={pet.name} species={pet.species} />
          <GlassLinkButton href="/adoption-form" className="min-h-11 justify-center">
            <FileText className="size-4" /> Printable Form
          </GlassLinkButton>
          <ShareButton
            title={`Adopt ${pet.name} on PawNir`}
            text={`${pet.name} (${pet.breed}, ${pet.age}) in ${pet.area} needs a loving home. Free adoption on PawNir.`}
            url={`https://pawnir.com/adopt/${pet.id}`}
            label="Share Profile"
            className="min-h-11 justify-center"
          />
        </div>
      </article>
    </PageShell>
  );
}
