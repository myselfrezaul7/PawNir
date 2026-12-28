import Image from "next/image";
import { PageShell } from "@/components/layout/PageShell";

export default function Loading() {
  return (
    <PageShell>
      <div role="status" aria-live="polite" className="space-y-8">
        <span className="sr-only">Loading PawNir…</span>

        <div className="flex items-center gap-2.5">
          <span className="relative inline-flex size-10 shrink-0 overflow-hidden rounded-xl bg-[#09090b] ring-1 ring-border">
            <Image
              src="/pawnir-logo.webp"
              alt=""
              fill
              sizes="40px"
              className="object-contain p-1.5"
              priority
            />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">PawNir</span>
        </div>

        <div className="space-y-4">
          <div className="h-6 w-44 animate-pulse rounded-full bg-muted" />
          <div className="h-11 w-full max-w-xl animate-pulse rounded-2xl bg-muted" />
          <div className="h-4 w-full max-w-md animate-pulse rounded-full bg-muted" />
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-36 animate-pulse rounded-full bg-muted" />
            <div className="h-12 w-36 animate-pulse rounded-full bg-muted" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="glass-tile rounded-2xl p-4 sm:rounded-3xl sm:p-5">
              <div className="size-10 animate-pulse rounded-xl bg-muted" />
              <div className="mt-4 h-4 w-3/4 animate-pulse rounded-full bg-muted" />
              <div className="mt-2 h-3 w-full animate-pulse rounded-full bg-muted" />
              <div className="mt-1.5 h-3 w-2/3 animate-pulse rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
