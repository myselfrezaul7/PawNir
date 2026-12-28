"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, ShieldAlert, ShieldCheck, User } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import { useAuth } from "@/contexts/AuthContext";

function friendlyAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  switch (code) {
    case "auth/not-configured":
      return "Cloud sign-in is not configured yet. Add NEXT_PUBLIC_FIREBASE_* environment variables to enable live accounts.";
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please try again.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Sign in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters long.";
    case "auth/missing-password":
      return "Please enter your password.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return "Email/password sign-in is not enabled for this Firebase project yet.";
    default:
      return "Authentication failed. Please try again.";
  }
}

export function LoginClient() {
  const router = useRouter();
  const {
    user,
    loading,
    isConfigured,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
  } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isSignup = mode === "signup";

  useEffect(() => {
    if (user && !loading) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setNotice(null);

    if (isSignup && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await signUpWithEmail(name.trim(), email.trim(), password);
      } else {
        await signInWithEmail(email.trim(), password, rememberMe);
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (googleBusy) return;
    setError(null);
    setNotice(null);
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setNotice(null);
    if (!email.includes("@")) {
      setError("Enter your email address above first, then tap Forgot password.");
      return;
    }
    try {
      await sendPasswordReset(email.trim());
      setNotice("Password reset link sent. Check your inbox (and spam folder).");
    } catch (err) {
      setError(friendlyAuthError(err));
    }
  };

  const switchMode = () => {
    setMode((current) => (current === "signin" ? "signup" : "signin"));
    setError(null);
    setNotice(null);
  };

  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Warm ambient radial glow behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -top-16 h-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.24),rgba(16,185,129,0.1)_45%,transparent_72%)] blur-2xl"
      />

      <div className="relative rounded-3xl border border-border/80 bg-surface/85 p-6 text-center shadow-2xl shadow-amber-950/10 backdrop-blur-xl sm:p-8 md:p-10">
        <Link
          href="/"
          aria-label="PawNir home"
          className="relative mx-auto block size-12 overflow-hidden rounded-full bg-[#09090b] shadow-md ring-1 ring-border"
        >
          <Image
            src="/pawnir-logo.webp"
            alt="PawNir logo"
            fill
            sizes="48px"
            priority
            className="object-contain p-1.5"
          />
        </Link>

        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {isSignup ? "Create Account" : "Welcome Back!"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {isSignup ? "Create your PawNir account" : "Sign in to your PawNir account"}
        </p>

        {!isConfigured && (
          <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-left text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="leading-relaxed text-muted-foreground">
                Cloud sign-in activates as soon as{" "}
                <span className="font-mono text-foreground">NEXT_PUBLIC_FIREBASE_*</span> environment
                variables are configured in Cloudflare. You can already explore the local dashboard
                below.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Explore Local Dashboard <ArrowRight className="size-3.5" />
            </Link>
          </div>
        )}

        <div className="mt-6">
          <GlassButton
            type="button"
            material="tinted"
            disabled={googleBusy}
            onClick={() => void handleGoogle()}
            className="min-h-12 w-full justify-center rounded-full border border-border/80 bg-surface text-sm font-semibold text-foreground shadow-sm hover:bg-muted"
          >
            <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3a7.2 7.2 0 0 1-10.72-3.78H1.34v3.09A12 12 0 0 0 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.33 14.31a7.2 7.2 0 0 1 0-4.62V6.6H1.34a12 12 0 0 0 0 10.8l3.99-3.09Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.34 6.6l3.99 3.09A7.15 7.15 0 0 1 12 4.75Z"
              />
            </svg>
            {googleBusy ? "Connecting…" : "Continue with Google"}
          </GlassButton>
        </div>

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            OR
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-left text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="mb-4 rounded-2xl border border-emerald-600/30 bg-emerald-600/10 px-4 py-3 text-left text-xs font-medium text-emerald-800 dark:text-emerald-300"
          >
            {notice}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {isSignup && (
            <label className="block space-y-1.5 text-sm">
              <span className="font-semibold">Full Name</span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-10 pr-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
                />
              </div>
            </label>
          )}

          <label className="block space-y-1.5 text-sm">
            <span className="font-semibold">Email Address</span>
            <input
              required
              type="email"
              inputMode="email"
              autoComplete="email"
              enterKeyHint="next"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="min-h-12 w-full rounded-2xl border border-border bg-background/80 px-4 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
            />
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-semibold">Password</span>
            <div className="relative">
              <input
                required
                type={showPassword ? "text" : "password"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                enterKeyHint="done"
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isSignup ? "At least 6 characters" : "Enter your password"}
                className="min-h-12 w-full rounded-2xl border border-border bg-background/80 pl-4 pr-12 text-base outline-none transition-[border-color,box-shadow] duration-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 sm:text-sm"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-2 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between gap-3 text-xs">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 font-medium text-muted-foreground">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="size-4 accent-emerald-600"
              />
              Keep me signed in
            </label>
            <button
              type="button"
              onClick={() => void handleForgotPassword()}
              className="inline-flex min-h-10 items-center font-semibold text-emerald-700 transition-colors hover:underline dark:text-emerald-400"
            >
              Forgot password?
            </button>
          </div>

          <GlassButton
            type="submit"
            material="tinted"
            disabled={submitting}
            aria-busy={submitting}
            className="min-h-12 w-full justify-center rounded-full bg-emerald-700 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 hover:bg-emerald-800 dark:bg-emerald-600"
          >
            {submitting
              ? isSignup
                ? "Creating account…"
                : "Signing in…"
              : isSignup
                ? "Create Account"
                : "Sign In with Email"}
          </GlassButton>
        </form>

        <p className="mt-5 text-xs text-muted-foreground">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={switchMode}
            className="inline-flex min-h-11 items-center font-semibold text-emerald-700 transition-colors hover:underline dark:text-emerald-400"
          >
            {isSignup ? "Sign in now" : "Sign up now"}
          </button>
        </p>

        <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5 text-emerald-600" />
          Secured by Firebase Authentication
        </p>
      </div>
    </div>
  );
}
