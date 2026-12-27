import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { sanitizeInput } from "@/lib/validation";

export interface AdminAuditEntry {
  actorUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}

export const AuditService = {
  async logAdminAction(entry: AdminAuditEntry): Promise<void> {
    const db = getFirebaseDb();
    const payload = {
      actorUid: sanitizeInput(entry.actorUid, 128),
      action: sanitizeInput(entry.action, 64),
      targetCollection: sanitizeInput(entry.targetCollection, 64),
      targetId: sanitizeInput(entry.targetId, 128),
      summary: sanitizeInput(entry.summary, 400),
      createdAt: serverTimestamp(),
    };
    if (!db) {
      if (process.env.NODE_ENV !== "production") {
        console.info("[AuditService:local]", payload);
      }
      return;
    }
    await addDoc(collection(db, "admin_audit_logs"), payload);
  },
};
