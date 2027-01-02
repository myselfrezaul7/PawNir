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

interface AdminMePayload {
  authenticated?: boolean;
  isAdmin?: boolean;
  firebaseAdminReady?: boolean;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfileState;
  localReports: LostFoundReport[];
  loading: boolean;
  isConfigured: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  firebaseAdminReady: boolean;
  refreshAdminStatus: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<void>;
  toggleFavorite: (id: string, label?: string) => void;
  addImpact: (pointsDelta: number, badgeId?: string) => void;
  addSubmittedReport: (report: LostFoundReport) => void;
  updateLocalReportStatus: (id: string, status: "open" | "reunited") => void;
  resetLocalData: () => void;
}

const PROFILE_STORAGE_KEY = "pawnir_profile_state_v1";
const REPORTS_STORAGE_KEY = "pawnir_submitted_reports_v1";
const LOCAL_VOLUNTEERS_KEY = "pawnir_local_volunteers_v1";
const LOCAL_PLEDGES_KEY = "pawnir_local_pledges_v1";
const LOCAL_DONORS_KEY = "pawnir_local_donors_v1";
const LOCAL_TRIBUTES_KEY = "pawnir_memorial_tributes_v1";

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

function clampUserPoints(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100000, Math.round(n)));
}

function sanitizePhotoUrlForCloud(url: string): string {
  if (!url) return "";
  if (url.startsWith("https://") && !/\s/.test(url) && url.length <= 2048) return url;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url) && url.length <= 65536) return url;
  return "";
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileState>(() => readStoredProfile());
  const [localReports, setLocalReports] = useState<LostFoundReport[]>(() => readStoredReports());
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(!isFirebaseConfigured);
  const [firebaseAdminReady, setFirebaseAdminReady] = useState(isFirebaseConfigured);

  const checkAdminForUser = useCallback(async (nextUser: User | null) => {
    if (!nextUser) {
      setIsAdmin(false);
      setAdminChecked(true);
      return;
    }
    try {
      const token = await nextUser.getIdToken();
      const res = await fetch("/api/admin/me", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        setIsAdmin(false);
        setAdminChecked(true);
        return;
      }
      const data = (await res.json()) as AdminMePayload;
      setIsAdmin(data.isAdmin === true);
      if (typeof data.firebaseAdminReady === "boolean") {
        setFirebaseAdminReady(data.firebaseAdminReady);
      }
    } catch {
      setIsAdmin(false);
    } finally {
      setAdminChecked(true);
    }
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    await checkAdminForUser(user);
  }, [checkAdminForUser, user]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      const path = typeof window !== "undefined" ? window.location.pathname : "";
      if (path.startsWith("/admin")) {
        void fetch("/api/admin/me", { cache: "no-store" })
          .then((r) => (r.ok ? (r.json() as Promise<AdminMePayload>) : null))
          .then((d) => {
            if (d && typeof d.firebaseAdminReady === "boolean") {
              setFirebaseAdminReady(d.firebaseAdminReady);
            }
          })
          .catch(() => {
            setFirebaseAdminReady(false);
          });
      }
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let idleHandle: number | null = null;
    let timerHandle: number | null = null;

    const bootstrap = () => {
      if (cancelled) return;
      void (async () => {
        try {
          const [{ getFirebaseAuth, getFirebaseDb }, { onAuthStateChanged }] = await Promise.all([
            import("@/lib/firebase"),
            import("firebase/auth"),
          ]);
          const auth = getFirebaseAuth();
          if (!auth) {
            if (!cancelled) {
              setLoading(false);
              setAdminChecked(true);
            }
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
                  const { doc, getDoc, serverTimestamp, setDoc } = await import("firebase/firestore");
                  const ref = doc(db, "users", nextUser.uid);
                  const snap = await getDoc(ref);
                  if (snap.exists()) {
                    const data = snap.data() as Partial<UserProfileState> & {
                      name?: string;
                      area?: string;
                    };
                    merged = {
                      ...merged,
                      displayName: data.displayName || data.name || merged.displayName,
                      district: data.district || data.area || merged.district,
                      phone: typeof data.phone === "string" ? data.phone : merged.phone,
                      bio: typeof data.bio === "string" ? data.bio : merged.bio,
                      photoURL: typeof data.photoURL === "string" ? data.photoURL : merged.photoURL,
                      favorites: Array.isArray(data.favorites) ? data.favorites : merged.favorites,
                      earnedBadges: Array.isArray(data.earnedBadges)
                        ? data.earnedBadges
                        : merged.earnedBadges,
                      points:
                        typeof data.points === "number" && Number.isFinite(data.points)
                          ? data.points
                          : merged.points,
                    };
                  } else {
                    const safeEmail = nextUser.emailVerified && nextUser.email ? nextUser.email : undefined;
                    await setDoc(ref, {
                      name: merged.displayName.slice(0, 100),
                      displayName: merged.displayName.slice(0, 100),
                      ...(safeEmail ? { email: safeEmail } : {}),
                      photoURL: sanitizePhotoUrlForCloud(merged.photoURL),
                      area: merged.district.slice(0, 120),
                      district: merged.district.slice(0, 120),
                      phone: merged.phone.slice(0, 25),
                      bio: merged.bio.slice(0, 500),
                      favorites: merged.favorites.slice(0, 100),
                      earnedBadges: ["member"],
                      points: 0,
                      role: "member",
                      createdAt: serverTimestamp(),
                      updatedAt: serverTimestamp(),
                    });
                  }
                } catch {
                  // Keep resilient local profile if Firestore rules/network fail
                }
              }

              if (!cancelled) {
                setProfile(merged);
                persistProfile(merged);
                await checkAdminForUser(nextUser);
              }
            } else if (!cancelled) {
              setIsAdmin(false);
              setAdminChecked(true);
            }
            if (!cancelled) setLoading(false);
          })();
        });
      } catch {
        if (!cancelled) {
          setLoading(false);
          setAdminChecked(true);
        }
      }
      })();
    };

    const pathname = typeof window !== "undefined" ? window.location.pathname : "";
    const needsImmediateAuth =
      pathname.startsWith("/login") ||
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/admin");

    if (needsImmediateAuth) {
      bootstrap();
    } else if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(bootstrap, { timeout: 1200 });
    } else {
      timerHandle = globalThis.setTimeout(bootstrap, 350) as unknown as number;
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) {
        globalThis.clearTimeout(timerHandle);
      }
      unsubscribe?.();
    };
  }, [checkAdminForUser]);

  const syncRemote = useCallback(async (uid: string, next: UserProfileState) => {
    if (!isFirebaseConfigured) return;
    try {
      const [{ getFirebaseDb }, { doc, serverTimestamp, updateDoc }] = await Promise.all([
        import("@/lib/firebase"),
        import("firebase/firestore"),
      ]);
      const db = getFirebaseDb();
      if (!db) return;
      // Never write immutable fields (`role`, `email`, `createdAt`, `points`, `earnedBadges`) on owner update.
      await updateDoc(doc(db, "users", uid), {
        name: next.displayName.slice(0, 100),
        displayName: next.displayName.slice(0, 100),
        photoURL: sanitizePhotoUrlForCloud(next.photoURL),
        area: next.district.slice(0, 120),
        district: next.district.slice(0, 120),
        phone: next.phone.slice(0, 25),
        bio: next.bio.slice(0, 500),
        favorites: next.favorites.slice(0, 100),
        updatedAt: serverTimestamp(),
      });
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
    setIsAdmin(false);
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
          points: clampUserPoints(prev.points + pointsDelta),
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

  const updateLocalReportStatus = useCallback((id: string, status: "open" | "reunited") => {
    setLocalReports((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, status } : item));
      persistReports(next);
      return next;
    });
    toast.success(status === "reunited" ? "Marked as reunited!" : "Reopened rescue alert");
  }, []);

  const resetLocalData = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(PROFILE_STORAGE_KEY);
        window.localStorage.removeItem(REPORTS_STORAGE_KEY);
        window.localStorage.removeItem(LOCAL_VOLUNTEERS_KEY);
        window.localStorage.removeItem(LOCAL_PLEDGES_KEY);
        window.localStorage.removeItem(LOCAL_DONORS_KEY);
        window.localStorage.removeItem(LOCAL_TRIBUTES_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    setProfile(DEFAULT_PROFILE);
    setLocalReports([]);
    toast.success("Local browser cache cleared");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      localReports,
      loading,
      isConfigured: isFirebaseConfigured,
      isAdmin,
      adminChecked,
      firebaseAdminReady,
      refreshAdminStatus,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      signOut,
      updateProfile,
      toggleFavorite,
      addImpact,
      addSubmittedReport,
      updateLocalReportStatus,
      resetLocalData,
    }),
    [
      user,
      profile,
      localReports,
      loading,
      isAdmin,
      adminChecked,
      firebaseAdminReady,
      refreshAdminStatus,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      signOut,
      updateProfile,
      toggleFavorite,
      addImpact,
      addSubmittedReport,
      updateLocalReportStatus,
      resetLocalData,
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
