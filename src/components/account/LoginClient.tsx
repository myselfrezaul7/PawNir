"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, LogIn, ShieldAlert, ShieldCheck } from "lucide-react";
import { GlassButton, GlassCard } from "@/components/liquid-glass";
import { useAuth } from "@/contexts/AuthContext";

export function LoginClient() {
  const router = useRouter();
  const { user, loading, isConfigured, signInWithGoogle } = useAuth();

  useEffect(() => {
    if (user && !loading) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  return (
    <GlassCard className="mx-auto max-w-md rounded-3xl border border-border/80 p-6 text-center sm:p-8">
      <div className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-emerald-600/12 text-emerald-700 dark:text-emerald-300">
        <LogIn className="size-6" />
      </div>

      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
        Sign in to PawNir
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Save favorite pets and shelters, track your rescue reports, and earn impact badges across Bangladesh.
      </p>

      {!isConfigured && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-left text-xs">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="leading-relaxed text-muted-foreground">
            Google Sign-In activates as soon as <span className="font-mono text-foreground">NEXT_PUBLIC_FIREBASE_*</span> environment variables are configured in Cloudflare. You can already explore your dynamic dashboard locally below.
          </p>
        </div>
      )}

      <div className="mt-6 space-y-3">
        <GlassButton
          type="button"
          material="tinted"
          onClick={() => void signInWithGoogle()}
          className="min-h-12 w-full justify-center bg-foreground text-background hover:opacity-90"
        >
          <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          Continue with Google
        </GlassButton>

        <Link
          href="/dashboard"
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-border bg-surface text-sm font-semibold text-foreground transition-colors hover:bg-muted"
        >
          Open Dashboard <ArrowRight className="size-4" />
        </Link>
      </div>

      <p className="mt-6 inline-flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="size-3.5 text-emerald-600" />
        Powered by Firebase Auth · Zero passwords stored
      </p>
    </GlassCard>
  );
}
