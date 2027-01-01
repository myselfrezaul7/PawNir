import { NextResponse } from "next/server";
import { checkIsAdminUser } from "@/lib/admin-auth";
import {
  getFirebaseAdmin,
  isFirebaseAdminConfigured,
  verifyFirebaseIdToken,
} from "@/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function GET(request: Request) {
  const firebaseAdminReady = isFirebaseAdminConfigured();

  if (!firebaseAdminReady) {
    return NextResponse.json(
      {
        authenticated: false,
        isAdmin: false,
        email: null,
        role: "member",
        firebaseAdminReady: false,
      },
      { status: 200, headers: NO_STORE },
    );
  }

  const verified = await verifyFirebaseIdToken(request);
  if (!verified.ok) {
    return NextResponse.json(
      {
        authenticated: false,
        isAdmin: false,
        email: null,
        role: "member",
        firebaseAdminReady: verified.reason !== "unavailable",
      },
      { status: 200, headers: NO_STORE },
    );
  }

  const admin = await getFirebaseAdmin();
  if (!admin) {
    return NextResponse.json(
      {
        authenticated: true,
        isAdmin: false,
        email: verified.user.email ?? null,
        role: "member",
        firebaseAdminReady: false,
      },
      { status: 200, headers: NO_STORE },
    );
  }

  const roleCheck = await checkIsAdminUser(admin, verified.user);
  return NextResponse.json(
    {
      authenticated: true,
      isAdmin: roleCheck.isAdmin,
      email: verified.user.email ?? null,
      role: roleCheck.role,
      firebaseAdminReady: true,
    },
    { status: 200, headers: NO_STORE },
  );
}
