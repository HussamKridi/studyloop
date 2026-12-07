import { orderedDocs } from "@/lib/server/query";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, notify, readJson, requireUser } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";
import { syncSellerSnippet } from "@/lib/server/users";
import type { Review } from "@/lib/types";
import { reviewInput } from "@/lib/validation";

/**
 * Purchase-verified review: only the buyer of a delivered order can review,
 * once per order (review doc id = order id).
 */
export const POST = handle(async (req) => {
  const user = await requireUser(req);
  const input = reviewInput.parse(await readJson(req));
  const db = adminDb();
  const orderRef = db.collection("orders").doc(input.orderId);
  const reviewRef = db.collection("reviews").doc(input.orderId);

  const sellerId = await db.runTransaction(async (tx) => {
    const [o, existing] = await Promise.all([tx.get(orderRef), tx.get(reviewRef)]);
    if (!o.exists) throw new ApiError(404, "Pedido no encontrado.");
    if (o.get("buyerId") !== user.uid) throw new ApiError(403, "Solo puedes valorar tus propias compras.");
    if (o.get("status") !== "entregado") throw new ApiError(409, "Podrás valorar cuando hayas recibido el pedido.");
    if (existing.exists || o.get("reviewed")) throw new ApiError(409, "Ya has valorado este pedido.");
    const sellerId = o.get("sellerId") as string;
    const sellerRef = db.collection("users").doc(sellerId);
    const [seller, buyer] = await Promise.all([tx.get(sellerRef), tx.get(db.collection("users").doc(user.uid))]);
    const count = (seller.get("ratingCount") as number) ?? 0;
    const avg = (seller.get("ratingAvg") as number) ?? 0;
    const newCount = count + 1;
    tx.set(reviewRef, {
      orderId: input.orderId,
      sellerId,
      buyerId: user.uid,
      buyer: { displayName: buyer.get("displayName"), username: buyer.get("username"), photoURL: buyer.get("photoURL") ?? null },
      seller: { displayName: seller.get("displayName"), username: seller.get("username") },
      rating: input.rating,
      comment: input.comment,
      createdAt: FieldValue.serverTimestamp(),
    });
    tx.update(orderRef, { reviewed: true });
    tx.update(sellerRef, { ratingCount: newCount, ratingAvg: Math.round(((avg * count + input.rating) / newCount) * 100) / 100 });
    return sellerId;
  });
  await syncSellerSnippet(sellerId);
  await notify(sellerId, { type: "review", title: "Has recibido una valoración", body: `${input.rating} ★ — ${input.comment.slice(0, 80)}`, link: "/cuenta/valoraciones" });
  return { ok: true };
});

export const GET = handle(async (req) => {
  const user = await requireUser(req, { allowSuspended: true });
  const db = adminDb();
  const [received, given] = await Promise.all([
    orderedDocs(db.collection("reviews").where("sellerId", "==", user.uid), "createdAt", "desc", 100),
    orderedDocs(db.collection("reviews").where("buyerId", "==", user.uid), "createdAt", "desc", 100),
  ]);
  const map = (docs: FirebaseFirestore.QueryDocumentSnapshot[]) => docs.map((d) => plain<Review>({ id: d.id, ...d.data() }));
  return { received: map(received), given: map(given) };
});
