import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bird, Cat, CheckCircle2, Dog, FileText, MapPin, Rabbit } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { AdoptionApplyDialog } from "@/components/adopt/AdoptionApplyDialog";
import { GlassLinkButton } from "@/components/shared/GlassLinkButton";
import { ShareButton } from "@/components/shared/ShareButton";
import { ANIMALS } from "@/data/animals";
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from "@/lib/seo";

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
  return buildPageMetadata({
    title: `Adopt ${pet.name} — ${pet.breed} in ${pet.area}`,
    ogTitle: `Adopt ${pet.name} on PawNir`,
    description: `${pet.breed} · ${pet.age} · ${pet.area}. ${pet.description}`,
    path: `/adopt/${pet.id}`,
    keywords: [
      `adopt ${pet.name}`,
      `${pet.breed} adoption Bangladesh`,
      `adopt ${pet.species} ${pet.area}`,
      "free rescue adoption PawNir",
    ],
  });
}

export default async function AdoptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pet = ANIMALS.find((a) => a.id === id);
  if (!pet) notFound();

  const petJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Adopt ${pet.name} — ${pet.breed}`,
    description: pet.description,
    url: `${SITE_URL}/adopt/${pet.id}`,
    mainEntity: {
      "@type": "Thing",
      name: pet.name,
      description: `${pet.breed} · ${pet.age} · ${pet.gender} · ${pet.area}. ${pet.description}`,
      additionalType: `https://pawnir.com/adopt#${pet.species}`,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "BDT",
      availability:
        pet.status === "open"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/adopt/${pet.id}`,
    },
  };

  return (
    <PageShell>
      <JsonLd data={petJsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Adoption Hub", path: "/adopt" },
          { name: pet.name, path: `/adopt/${pet.id}` },
        ])}
      />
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
