import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, notify, readJson, requireUser } from "@/lib/server/api";
import { messageInput } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handle<Ctx>(async (req, { params }) => {
  const user = await requireUser(req);
  const { id } = await params;
  const { text } = messageInput.parse(await readJson(req));
  const db = adminDb();
  const ref = db.collection("conversations").doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw new ApiError(404, "Conversación no encontrada.");
  const participants = snap.get("participants") as string[];
  if (!participants.includes(user.uid)) throw new ApiError(403, "No participas en esta conversación.");
  const other = participants.find((p) => p !== user.uid)!;

  const batch = db.batch();
  batch.set(ref.collection("messages").doc(), { senderId: user.uid, text, createdAt: FieldValue.serverTimestamp() });
  batch.update(ref, {
    lastMessage: text.slice(0, 140),
    lastMessageAt: FieldValue.serverTimestamp(),
    lastSenderId: user.uid,
    [`unread.${other}`]: FieldValue.increment(1),
  });
  await batch.commit();

  // Avoid notification spam: one notification while the previous is unread.
  const unread = (snap.get(`unread.${other}`) as number) ?? 0;
  if (unread === 0) {
    const name = snap.get(`participantInfo.${user.uid}.displayName`) ?? "Alguien";
    await notify(other, { type: "message", title: `Nuevo mensaje de ${name}`, body: text.slice(0, 100), link: `/cuenta/mensajes?c=${id}` });
  }
  return { ok: true };
});
