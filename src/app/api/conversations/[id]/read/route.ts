import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, requireUser } from "@/lib/server/api";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handle<Ctx>(async (req, { params }) => {
  const user = await requireUser(req, { allowSuspended: true });
  const ref = adminDb().collection("conversations").doc((await params).id);
  const snap = await ref.get();
  if (!snap.exists || !(snap.get("participants") as string[]).includes(user.uid)) throw new ApiError(404, "Conversación no encontrada.");
  await ref.update({ [`unread.${user.uid}`]: 0 });
  return { ok: true };
});
