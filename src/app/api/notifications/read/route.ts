import { adminDb } from "@/lib/firebase/admin";
import { handle, requireUser } from "@/lib/server/api";

export const POST = handle(async (req) => {
  const user = await requireUser(req, { allowSuspended: true });
  const db = adminDb();
  const snap = await db.collection("notifications").where("userId", "==", user.uid).where("read", "==", false).limit(200).get();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
  await batch.commit();
  return { ok: true };
});
