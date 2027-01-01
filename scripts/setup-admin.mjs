#!/usr/bin/env node
/**
 * PawNir Admin Bootstrap Script
 * Grants Firebase Auth custom claim `{ admin: true }` AND sets `users/{uid}.role = "admin"`
 * in Firestore (pawnir-99).
 *
 * Usage:
 *   FIREBASE_ADMIN_PROJECT_ID=pawnir-99 \
 *   FIREBASE_ADMIN_CLIENT_EMAIL=... \
 *   FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n" \
 *   node scripts/setup-admin.mjs --email=myselfrezaul@gmail.com
 */
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, initializeFirestore } from "firebase-admin/firestore";

const emailArg = process.argv.find((a) => a.startsWith("--email="));
const email = (emailArg ? emailArg.slice("--email=".length) : "").trim().toLowerCase();

if (!email || !email.includes("@")) {
  console.error("Usage: node scripts/setup-admin.mjs --email=your-admin@gmail.com");
  process.exit(1);
}

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim().replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  console.error(
    "Missing FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, or FIREBASE_ADMIN_PRIVATE_KEY.",
  );
  process.exit(1);
}

const app = initializeApp({
  credential: cert({ projectId, clientEmail, privateKey }),
  projectId,
});

const auth = getAuth(app);
const db = initializeFirestore(app, { preferRest: true });

try {
  const user = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
  await db.collection("users").doc(user.uid).set(
    {
      email: user.email || email,
      role: "admin",
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  console.log(`Admin granted for ${email} (uid=${user.uid}). Sign out and back in to refresh token.`);
} catch (err) {
  console.error("Failed to grant admin role:", err instanceof Error ? err.message : String(err));
  process.exit(1);
}
