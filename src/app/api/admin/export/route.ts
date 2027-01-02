import { NextResponse } from "next/server";
import {
  ADMIN_COLLECTIONS,
  serializeDocData,
  verifyAdminRequest,
  writeServerAuditLog,
  type AdminCollectionName,
} from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAdminCollection(val: string): val is AdminCollectionName {
  return (ADMIN_COLLECTIONS as readonly string[]).includes(val);
}

/**
 * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) and escape RFC 4180 quotes.
 */
function csvCell(value: unknown): string {
  let str = "";
  if (value === null || value === undefined) {
    str = "";
  } else if (typeof value === "object") {
    str = JSON.stringify(value);
  } else {
    str = String(value);
  }
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function toCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return "\uFEFF\"id\"\n";
  const keySet = new Set<string>(["id"]);
  for (const row of rows) {
    for (const k of Object.keys(row)) keySet.add(k);
  }
  const headers = Array.from(keySet);
  const lines = [headers.map((h) => csvCell(h)).join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => csvCell(row[h])).join(","));
  }
  // UTF-8 BOM ensures Excel & Google Sheets open Bengali/Unicode names properly
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) return auth.response;

  const rate = checkRateLimit(`admin-export:${auth.user.uid}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many exports. Please wait a minute." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(Math.max(1, Math.ceil(rate.retryAfterMs / 1000))),
        },
      },
    );
  }

  const mergeReportContacts = async (
    rows: Array<Record<string, unknown>>,
  ): Promise<Array<Record<string, unknown>>> => {
    if (rows.length === 0) return rows;
    try {
      const contactMap = new Map<string, { contactName?: unknown; contactPhone?: unknown }>();
      for (let i = 0; i < rows.length; i += 100) {
        const chunk = rows.slice(i, i + 100);
        const refs = chunk.map((r) => auth.admin.db.collection("report_contacts").doc(String(r.id)));
        const snaps = await auth.admin.db.getAll(...refs);
        for (const s of snaps) {
          if (s.exists) {
            const d = s.data() ?? {};
            contactMap.set(s.id, { contactName: d.contactName, contactPhone: d.contactPhone });
          }
        }
      }
      return rows.map((row) => {
        const c = contactMap.get(String(row.id));
        if (!c) return row;
        return {
          ...row,
          ...(c.contactName !== undefined ? { contactName: c.contactName } : {}),
          ...(c.contactPhone !== undefined ? { contactPhone: c.contactPhone } : {}),
        };
      });
    } catch {
      return rows;
    }
  };

  const url = new URL(request.url);
  const collectionParam = (url.searchParams.get("collection") || "volunteers").trim();
  const format = (url.searchParams.get("format") || "csv").trim().toLowerCase();
  const dateTag = new Date().toISOString().slice(0, 10);

  if (collectionParam === "all") {
    const backup: Record<string, Array<Record<string, unknown>>> = {};
    for (const col of ADMIN_COLLECTIONS) {
      try {
        const snap = await auth.admin.db.collection(col).limit(500).get();
        const serialized = snap.docs.map((d) => serializeDocData(d.id, d.data()));
        backup[col] = col === "reports" ? await mergeReportContacts(serialized) : serialized;
      } catch {
        backup[col] = [];
      }
    }

    await writeServerAuditLog(auth.admin, auth.user, {
      action: "export_backup",
      targetCollection: "all",
      targetId: dateTag,
      summary: `Exported full JSON backup (${Object.values(backup).reduce((a, b) => a + b.length, 0)} rows)`,
    }).catch(() => {});

    return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), collections: backup }, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="pawnir-backup-${dateTag}.json"`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (!isAdminCollection(collectionParam)) {
    return NextResponse.json(
      { error: "Unknown collection for export." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  let rows: Array<Record<string, unknown>> = [];
  try {
    const snap = await auth.admin.db.collection(collectionParam).limit(500).get();
    rows = snap.docs.map((d) => serializeDocData(d.id, d.data()));
    if (collectionParam === "reports") {
      rows = await mergeReportContacts(rows);
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to read collection for export." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  await writeServerAuditLog(auth.admin, auth.user, {
    action: "export_collection",
    targetCollection: collectionParam,
    targetId: dateTag,
    summary: `Exported ${rows.length} ${collectionParam} records as ${format.toUpperCase()}`,
  }).catch(() => {});

  if (format === "json") {
    return new NextResponse(
      JSON.stringify({ collection: collectionParam, exportedAt: new Date().toISOString(), count: rows.length, items: rows }, null, 2),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="pawnir-${collectionParam}-${dateTag}.json"`,
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const csv = toCsv(rows);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pawnir-${collectionParam}-${dateTag}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
