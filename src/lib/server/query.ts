import "server-only";
import type { Query, QuerySnapshot } from "firebase-admin/firestore";

let setupTriggered = false;

/**
 * Runs `query.orderBy(field, dir).limit(n)`. If Firestore answers that a
 * composite index is missing (FAILED_PRECONDITION), it starts index creation
 * once in the background and falls back to the unordered query, sorting in
 * memory — so pages keep working while indexes are still building.
 */
export async function orderedDocs(query: Query, field: string, dir: "asc" | "desc", limit: number) {
  let snap: QuerySnapshot;
  try {
    snap = await query.orderBy(field, dir).limit(limit).get();
    return snap.docs;
  } catch (e) {
    if ((e as { code?: number }).code !== 9) throw e;
    if (!setupTriggered) {
      setupTriggered = true;
      import("./setup").then((m) => m.runSetup()).catch((err) => console.error("index setup failed", err));
    }
    snap = await query.limit(Math.max(limit, 500)).get();
    const key = (d: FirebaseFirestore.QueryDocumentSnapshot) => {
      const v = d.get(field);
      return v?.toMillis ? v.toMillis() : (v ?? 0);
    };
    const docs = [...snap.docs].sort((a, b) => (dir === "desc" ? key(b) - key(a) : key(a) - key(b)));
    return docs.slice(0, limit);
  }
}
