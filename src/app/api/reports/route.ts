import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, readJson, requireUser } from "@/lib/server/api";
import { reportInput } from "@/lib/validation";

export const POST = handle(async (req) => {
  const user = await requireUser(req);
  const input = reportInput.parse(await readJson(req));
  const db = adminDb();
  const target = await db.collection(input.targetType === "product" ? "products" : "users").doc(input.targetId).get();
  if (!target.exists) throw new ApiError(404, "No encontramos lo que quieres denunciar.");
  // One open report per user/target.
  const id = `${input.targetType}_${input.targetId}_${user.uid}`;
  await db.collection("reports").doc(id).set({
    ...input,
    targetTitle: input.targetType === "product" ? target.get("title") : target.get("displayName"),
    reporterId: user.uid,
    status: "open",
    createdAt: FieldValue.serverTimestamp(),
  });
  return { ok: true };
});
