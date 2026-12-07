import { orderedDocs } from "@/lib/server/query";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, readJson, requireAdmin } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";
import type { PublicProfile } from "@/lib/types";

export const GET = handle(async (req) => {
  await requireAdmin(req);
  const q = new URL(req.url).searchParams.get("q")?.toLowerCase().trim();
  const snap = { docs: await orderedDocs(adminDb().collection("users"), "createdAt", "desc", 300) };
  let users = snap.docs.map((d) => plain<PublicProfile>({ uid: d.id, ...d.data() }));
  if (q) users = users.filter((u) => u.username?.includes(q) || u.displayName?.toLowerCase().includes(q));
  return { users };
});

const input = z.object({ uid: z.string().min(1), suspended: z.boolean() });

/** Suspends/reactivates: disables Firebase Auth sign-in, revokes sessions and pauses listings. */
export const PATCH = handle(async (req) => {
  const admin = await requireAdmin(req);
  const { uid, suspended } = input.parse(await readJson(req));
  if (uid === admin.uid) throw new ApiError(400, "No puedes suspender tu propia cuenta.");
  const db = adminDb();
  await adminAuth().updateUser(uid, { disabled: suspended });
  if (suspended) await adminAuth().revokeRefreshTokens(uid);
  await db.collection("users").doc(uid).update({ suspended, updatedAt: FieldValue.serverTimestamp() });
  if (suspended) {
    const snap = await db.collection("products").where("sellerId", "==", uid).where("status", "==", "active").get();
    const batch = db.batch();
    snap.docs.forEach((d) => batch.update(d.ref, { status: "paused", pausedByAdmin: true }));
    await batch.commit();
  }
  return { ok: true };
});
