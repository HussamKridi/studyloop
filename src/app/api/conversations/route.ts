import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, readJson, requireUser } from "@/lib/server/api";
import { getProfile } from "@/lib/server/users";

/** Opens (or reuses) the buyer–seller conversation about a product. */
export const POST = handle(async (req) => {
  const user = await requireUser(req);
  const { productId } = z.object({ productId: z.string().min(1) }).parse(await readJson(req));
  const db = adminDb();
  const p = await db.collection("products").doc(productId).get();
  if (!p.exists || p.get("status") === "removed") throw new ApiError(404, "Producto no encontrado.");
  const sellerId = p.get("sellerId") as string;
  if (sellerId === user.uid) throw new ApiError(400, "No puedes escribirte a ti mismo.");

  // Deterministic id → one conversation per buyer/product.
  const id = `${productId}_${user.uid}`;
  const ref = db.collection("conversations").doc(id);
  const existing = await ref.get();
  if (!existing.exists) {
    const [me, seller] = await Promise.all([getProfile(user.uid), getProfile(sellerId)]);
    await ref.set({
      participants: [user.uid, sellerId],
      buyerId: user.uid,
      sellerId,
      productId,
      productTitle: p.get("title"),
      productImage: (p.get("images") as string[])[0] ?? null,
      participantInfo: {
        [user.uid]: { displayName: me.displayName, username: me.username, photoURL: me.photoURL ?? null },
        [sellerId]: { displayName: seller.displayName, username: seller.username, photoURL: seller.photoURL ?? null },
      },
      lastMessage: null,
      lastMessageAt: FieldValue.serverTimestamp(),
      unread: { [user.uid]: 0, [sellerId]: 0 },
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  return { id };
});
