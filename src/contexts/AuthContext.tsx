"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { toast } from "@/components/liquid-glass/glass-toast";
import { type LostFoundReport } from "@/data/lost-reports";
import { isFirebaseConfigured } from "@/lib/firebase-config";

export interface UserProfileState {
  displayName: string;
  email: string;
  photoURL: string;
  district: string;
  phone: string;
  bio: string;
  points: number;
  favorites: string[];
  earnedBadges: string[];
}

export interface ProfilePatch {
  displayName?: string;
  photoURL?: string;
  district?: string;
  phone?: string;
  bio?: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfileState;
  localReports: LostFoundReport[];
  loading: boolean;
  isConfigured: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<void>;
  toggleFavorite: (id: string, label?: string) => void;
  addImpact: (pointsDelta: number, badgeId?: string) => void;
  addSubmittedReport: (report: LostFoundReport) => void;
}

const PROFILE_STORAGE_KEY = "pawnir_profile_state_v1";
const REPORTS_STORAGE_KEY = "pawnir_submitted_reports_v1";

const DEFAULT_PROFILE: UserProfileState = {
  displayName: "Animal Friend",
  email: "",
  photoURL: "",
  district: "Dhaka",
  phone: "",
  bio: "",
  points: 10,
  favorites: [],
  earnedBadges: ["member"],
};

function readStoredProfile(): UserProfileState {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfileState>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      earnedBadges: Array.isArray(parsed.earnedBadges)
        ? parsed.earnedBadges
        : DEFAULT_PROFILE.earnedBadges,
      points: typeof parsed.points === "number" && Number.isFinite(parsed.points) ? parsed.points : 10,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function readStoredReports(): LostFoundReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistProfile(next: UserProfileState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors (e.g. large avatar data URLs)
  }
}

function persistReports(next: LostFoundReport[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(next.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileState>(() => readStoredProfile());
  const [localReports, setLocalReports] = useState<LostFoundReport[]>(() => readStoredReports());
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    void (async () => {
      try {
        const [{ getFirebaseAuth, getFirebaseDb }, { onAuthStateChanged }] = await Promise.all([
          import("@/lib/firebase"),
          import("firebase/auth"),
        ]);
        const auth = getFirebaseAuth();
        if (!auth) {
          if (!cancelled) setLoading(false);
          return;
        }

        unsubscribe = onAuthStateChanged(auth, (nextUser) => {
          if (cancelled) return;
          setUser(nextUser);

          void (async () => {
            if (nextUser) {
              const db = getFirebaseDb();
              let merged: UserProfileState = {
                ...readStoredProfile(),
                displayName: nextUser.displayName || readStoredProfile().displayName,
                email: nextUser.email || "",
                photoURL: nextUser.photoURL || readStoredProfile().photoURL,
              };

              if (db) {
                try {
                  const { doc, getDoc, setDoc } = await import("firebase/firestore");
                  const snap = await getDoc(doc(db, "users", nextUser.uid));
                  if (snap.exists()) {
                    const data = snap.data() as Partial<UserProfileState>;
                    merged = {
                      ...merged,
                      ...data,
                      favorites: Array.isArray(data.favorites) ? data.favorites : merged.favorites,
                      earnedBadges: Array.isArray(data.earnedBadges)
                        ? data.earnedBadges
                        : merged.earnedBadges,
                      points: typeof data.points === "number" ? data.points : merged.points,
                    };
                  } else {
                    await setDoc(doc(db, "users", nextUser.uid), merged, { merge: true });
                  }
                } catch {
                  // Keep resilient local profile if Firestore rules/network fail
                }
              }

              if (!cancelled) {
                setProfile(merged);
                persistProfile(merged);
              }
            }
            if (!cancelled) setLoading(false);
          })();
        });
      } catch {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const syncRemote = useCallback(async (uid: string, next: UserProfileState) => {
    if (!isFirebaseConfigured) return;
    try {
      const [{ getFirebaseDb }, { doc, setDoc }] = await Promise.all([
        import("@/lib/firebase"),
        import("firebase/firestore"),
      ]);
      const db = getFirebaseDb();
      if (!db) return;
      await setDoc(doc(db, "users", uid), next, { merge: true });
    } catch {
      // Non-fatal: local state remains updated
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured) {
      toast.info("Cloud sign-in pending setup", {
        description: "Add NEXT_PUBLIC_FIREBASE_* keys in Cloudflare to enable live Google login.",
      });
      return;
    }
    try {
      const [{ getFirebaseAuth }, authSdk] = await Promise.all([
        import("@/lib/firebase"),
        import("firebase/auth"),
      ]);
      const auth = getFirebaseAuth();
      if (!auth) return;
      const provider = new authSdk.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        await authSdk.signInWithPopup(auth, provider);
        toast.success("Signed in with Google");
      } catch (err: unknown) {
        const code =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code?: unknown }).code)
            : "";
        if (
          code === "auth/popup-blocked" ||
          code === "auth/operation-not-supported-in-this-environment"
        ) {
          await authSdk.signInWithRedirect(auth, provider);
          return;
        }
        if (code !== "auth/popup-closed-by-user") {
          toast.error("Google sign-in could not complete. Please try again.");
        }
      }
    } catch {
      toast.error("Google sign-in could not complete. Please try again.");
    }
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      if (!isFirebaseConfigured) {
        toast.info("Cloud sign-in pending setup", {
          description: "Add NEXT_PUBLIC_FIREBASE_* keys in Cloudflare to enable live email login.",
        });
        const error = new Error("Firebase Auth is not configured.");
        (error as Error & { code?: string }).code = "auth/not-configured";
        throw error;
      }
      const [{ getFirebaseAuth }, authSdk] = await Promise.all([
        import("@/lib/firebase"),
        import("firebase/auth"),
      ]);
      const auth = getFirebaseAuth();
      if (!auth) {
        const error = new Error("Firebase Auth is not configured.");
        (error as Error & { code?: string }).code = "auth/not-configured";
        throw error;
      }
      await authSdk.setPersistence(
        auth,
        rememberMe ? authSdk.browserLocalPersistence : authSdk.browserSessionPersistence,
      );
      await authSdk.signInWithEmailAndPassword(auth, email.trim(), password);
      toast.success("Signed in with email");
    },
    [],
  );

  const signUpWithEmail = useCallback(async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured) {
      toast.info("Cloud sign-up pending setup", {
        description: "Add NEXT_PUBLIC_FIREBASE_* keys in Cloudflare to enable live accounts.",
      });
      const error = new Error("Firebase Auth is not configured.");
      (error as Error & { code?: string }).code = "auth/not-configured";
      throw error;
    }
    const [{ getFirebaseAuth }, authSdk] = await Promise.all([
      import("@/lib/firebase"),
      import("firebase/auth"),
    ]);
    const auth = getFirebaseAuth();
    if (!auth) {
      const error = new Error("Firebase Auth is not configured.");
      (error as Error & { code?: string }).code = "auth/not-configured";
      throw error;
    }
    await authSdk.setPersistence(auth, authSdk.browserLocalPersistence);
    const credential = await authSdk.createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );
    const cleanName = name.trim();
    if (cleanName) {
      await authSdk.updateProfile(credential.user, { displayName: cleanName });
    }
    setUser(credential.user);
    setProfile((prev) => {
      const next: UserProfileState = {
        ...prev,
        displayName: cleanName || prev.displayName,
        email: email.trim(),
      };
      persistProfile(next);
      return next;
    });
    toast.success("Account created");
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!isFirebaseConfigured) {
      toast.info("Cloud sign-in pending setup", {
        description: "Password reset emails activate once Firebase is configured.",
      });
      const error = new Error("Firebase Auth is not configured.");
      (error as Error & { code?: string }).code = "auth/not-configured";
      throw error;
    }
    const [{ getFirebaseAuth }, authSdk] = await Promise.all([
      import("@/lib/firebase"),
      import("firebase/auth"),
    ]);
    const auth = getFirebaseAuth();
    if (!auth) return;
    await authSdk.sendPasswordResetEmail(auth, email.trim());
    toast.success("Password reset email sent", {
      description: "Check your inbox for a secure Firebase reset link.",
    });
  }, []);

  const signOut = useCallback(async () => {
    if (isFirebaseConfigured) {
      try {
        const [{ getFirebaseAuth }, { signOut: firebaseSignOut }] = await Promise.all([
          import("@/lib/firebase"),
          import("firebase/auth"),
        ]);
        const auth = getFirebaseAuth();
        if (auth) {
          await firebaseSignOut(auth);
        }
      } catch {
        // Local sign-out still completes if Firebase is unreachable
      }
    }
    setUser(null);
    toast.success("Signed out");
  }, []);

  const updateProfile = useCallback(
    async (patch: ProfilePatch) => {
      setProfile((prev) => {
        const next: UserProfileState = {
          ...prev,
          ...(patch.displayName !== undefined ? { displayName: patch.displayName.trim() || prev.displayName } : {}),
          ...(patch.district !== undefined ? { district: patch.district.trim() || "Dhaka" } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone.trim() } : {}),
          ...(patch.bio !== undefined ? { bio: patch.bio.trim().slice(0, 240) } : {}),
          ...(patch.photoURL !== undefined ? { photoURL: patch.photoURL } : {}),
        };
        persistProfile(next);
        if (user) void syncRemote(user.uid, next);
        return next;
      });
      toast.success("Profile saved");
    },
    [user, syncRemote],
  );

  const toggleFavorite = useCallback(
    (id: string, label?: string) => {
      setProfile((prev) => {
        const exists = prev.favorites.includes(id);
        const favorites = exists
          ? prev.favorites.filter((item) => item !== id)
          : [id, ...prev.favorites];
        const next = { ...prev, favorites };
        persistProfile(next);
        if (user) void syncRemote(user.uid, next);
        toast.success(exists ? "Removed from favorites" : `Saved ${label ?? "to favorites"}`);
        return next;
      });
    },
    [user, syncRemote],
  );

  const addImpact = useCallback(
    (pointsDelta: number, badgeId?: string) => {
      setProfile((prev) => {
        const earnedBadges =
          badgeId && !prev.earnedBadges.includes(badgeId)
            ? [...prev.earnedBadges, badgeId]
            : prev.earnedBadges;
        const next: UserProfileState = {
          ...prev,
          points: prev.points + pointsDelta,
          earnedBadges,
        };
        persistProfile(next);
        if (user) void syncRemote(user.uid, next);
        return next;
      });
    },
    [user, syncRemote],
  );

  const addSubmittedReport = useCallback((report: LostFoundReport) => {
    setLocalReports((prev) => {
      const next = [report, ...prev.filter((item) => item.id !== report.id)];
      persistReports(next);
      return next;
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      localReports,
      loading,
      isConfigured: isFirebaseConfigured,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      signOut,
      updateProfile,
      toggleFavorite,
      addImpact,
      addSubmittedReport,
    }),
    [
      user,
      profile,
      localReports,
      loading,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      signOut,
      updateProfile,
      toggleFavorite,
      addImpact,
      addSubmittedReport,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
