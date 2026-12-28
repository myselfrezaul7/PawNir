"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, Phone, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="glass-tile w-full max-w-md rounded-3xl p-6 text-center sm:p-8">
        <div className="mx-auto flex items-center justify-center gap-2.5">
          <span className="relative inline-flex size-11 shrink-0 overflow-hidden rounded-xl bg-[#09090b] ring-1 ring-border">
            <Image
              src="/pawnir-logo.webp"
              alt="PawNir logo"
              fill
              sizes="44px"
              className="object-contain p-1.5"
              priority
            />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">PawNir</span>
        </div>

        <div className="mx-auto mt-5 inline-flex size-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300">
          <AlertTriangle className="size-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t load this page. Try again, or call the national DLS veterinary helpline
          if an animal needs urgent help.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href="tel:16358"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 dark:bg-emerald-600"
          >
            <Phone className="size-4" />
            Call 16358 — DLS Helpline
          </a>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-background/80 px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-4" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Home className="size-4" />
            Back to PawNir home
          </Link>
        </div>
      </div>
    </main>
  );
}
