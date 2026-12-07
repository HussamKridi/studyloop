import "server-only";
import { Timestamp, type DocumentSnapshot } from "firebase-admin/firestore";

/** Recursively converts Firestore Timestamps to ISO strings so data can cross to client components. */
export function plain<T = unknown>(value: unknown): T {
  if (value instanceof Timestamp) return value.toDate().toISOString() as T;
  if (Array.isArray(value)) return value.map((v) => plain(v)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = plain(v);
    return out as T;
  }
  return value as T;
}

export function docData<T>(snap: DocumentSnapshot): T | null {
  if (!snap.exists) return null;
  return plain<T>({ id: snap.id, ...snap.data() });
}
