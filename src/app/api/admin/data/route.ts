import { NextResponse } from "next/server";
import { ANIMALS } from "@/data/animals";
import { BLOOD_DONORS } from "@/data/donors";
import { FOSTERS } from "@/data/fosters";
import { VETS } from "@/data/vets";
import {
  ADMIN_COLLECTIONS,
  serializeDocData,
  verifyAdminRequest,
  type AdminCollectionName,
} from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;

function isAdminCollection(val: string): val is AdminCollectionName {
  return (ADMIN_COLLECTIONS as readonly string[]).includes(val);
}

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const rate = checkRateLimit(`admin-data:${auth.user.uid}`, 40, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many admin data requests. Slow down." },
      {
        status: 429,
        headers: {
          ...NO_STORE,
          "Retry-After": String(Math.max(1, Math.ceil(rate.retryAfterMs / 1000))),
        },
      },
    );
  }

  const url = new URL(request.url);
  const collectionParam = (url.searchParams.get("collection") || "overview").trim();
  const statusFilter = (url.searchParams.get("status") || "").trim().toLowerCase();
  const rawLimit = Number(url.searchParams.get("limit") || "50");
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(100, Math.round(rawLimit))) : 50;

  if (collectionParam === "overview") {
    const counts: Record<string, number> = {};
    await Promise.all(
      ADMIN_COLLECTIONS.map(async (col) => {
        try {
          const agg = await auth.admin.db.collection(col).count().get();
          counts[col] = agg.data().count;
        } catch {
          counts[col] = 0;
        }
      }),
    );

    let recentAudit: Array<Record<string, unknown>> = [];
    try {
      const snap = await auth.admin.db
        .collection("admin_audit_logs")
        .orderBy("createdAt", "desc")
        .limit(8)
        .get();
      recentAudit = snap.docs.map((d) => serializeDocData(d.id, d.data()));
    } catch {
      recentAudit = [];
    }

    return NextResponse.json(
      {
        ok: true,
        collection: "overview",
        counts,
        seedStats: {
          vets: VETS.length,
          fosters: FOSTERS.length,
          animals: ANIMALS.length,
          bloodDonors: BLOOD_DONORS.length,
        },
        recentAudit,
      },
      { status: 200, headers: NO_STORE },
    );
  }

  if (!isAdminCollection(collectionParam)) {
    return NextResponse.json(
      { error: "Unknown collection requested." },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    let snap;
    try {
      snap = await auth.admin.db
        .collection(collectionParam)
        .orderBy("createdAt", "desc")
        .limit(limit)
        .get();
    } catch {
      snap = await auth.admin.db.collection(collectionParam).limit(limit).get();
    }

    let items = snap.docs.map((d) => serializeDocData(d.id, d.data()));

    if (collectionParam === "reports" && items.length > 0) {
      try {
        const contactRefs = items.map((item) =>
          auth.admin.db.collection("report_contacts").doc(String(item.id)),
        );
        const contactSnaps = await auth.admin.db.getAll(...contactRefs);
        const contactMap = new Map<string, { contactName?: unknown; contactPhone?: unknown }>();
        for (const cSnap of contactSnaps) {
          if (cSnap.exists) {
            const cData = cSnap.data() ?? {};
            contactMap.set(cSnap.id, {
              contactName: cData.contactName,
              contactPhone: cData.contactPhone,
            });
          }
        }
        items = items.map((item) => {
          const contact = contactMap.get(String(item.id));
          if (!contact) return item;
          return {
            ...item,
            ...(contact.contactName !== undefined ? { contactName: contact.contactName } : {}),
            ...(contact.contactPhone !== undefined ? { contactPhone: contact.contactPhone } : {}),
          };
        });
      } catch {
        // Keep reports readable even if contact lookup fails
      }
    }

    if (statusFilter && statusFilter !== "all") {
      items = items.filter((item) => {
        if (collectionParam === "memorials") {
          return statusFilter === "approved"
            ? item.approved === true
            : item.approved !== true;
        }
        return String(item.status || "").toLowerCase() === statusFilter;
      });
    }

    return NextResponse.json(
      {
        ok: true,
        collection: collectionParam,
        total: items.length,
        items,
      },
      { status: 200, headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load records from Firestore." },
      { status: 500, headers: NO_STORE },
    );
  }
}
