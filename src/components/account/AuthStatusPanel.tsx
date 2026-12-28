"use client";

import { useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { LogIn, LogOut, ShieldAlert, UserCheck } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

export function AuthStatusPanel({
  onUserChange,
}: {
  onUserChange?: (user: User | null) => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      onUserChange?.(null);
      return;
    }
    const unsub = onAuthStateChanged(auth, (next) => {
      setUser(next);
      onUserChange?.(next);
    });
    return () => unsub();
  }, [onUserChange]);

  const handleSignIn = async () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setStatusMsg("Firebase Auth is not configured in this environment.");
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setStatusMsg("Signed in with Google.");
    } catch {
      setStatusMsg("Sign-in cancelled or unavailable.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      await signOut(auth);
      setStatusMsg("Signed out.");
    } finally {
      setBusy(false);
    }
  };

  if (!isFirebaseConfigured) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div>
          <p className="font-semibold">Cloud Sign-In Not Configured</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Add your `NEXT_PUBLIC_FIREBASE_*` keys in environment variables to enable Google Sign-In and synced cloud records. Local browser activity remains available below.
          </p>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <UserCheck className="size-6 text-emerald-600" />
          <div>
            <p className="font-semibold">{user.displayName || "PawNir Member"}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <GlassButton type="button" disabled={busy} className="min-h-10 px-4" onClick={handleSignOut}>
          <LogOut className="size-4" /> Sign Out
        </GlassButton>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/70 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Sign in to sync your PawNir activity</p>
          <p className="text-xs text-muted-foreground">
            Uses Firebase Google Sign-In — no passwords stored by PawNir.
          </p>
        </div>
        <GlassButton
          type="button"
          material="tinted"
          disabled={busy}
          className="min-h-11 justify-center bg-emerald-700 px-5 text-white hover:bg-emerald-800"
          onClick={handleSignIn}
        >
          <LogIn className="size-4" /> Continue with Google
        </GlassButton>
      </div>
      {statusMsg && <p className="text-xs text-muted-foreground">{statusMsg}</p>}
    </div>
  );
}
