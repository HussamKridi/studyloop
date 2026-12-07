import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, requireUser } from "@/lib/server/api";

type Ctx = { params: Promise<{ id: string }> };

async function toggle(req: Request, id: string, add: boolean) {
  const user = await requireUser(req);
  const db = adminDb();
  const productRef = db.collection("products").doc(id);
  const favRef = db.collection("users").doc(user.uid).collection("favorites").doc(id);
  await db.runTransaction(async (tx) => {
    const [p, f] = await Promise.all([tx.get(productRef), tx.get(favRef)]);
    if (!p.exists) throw new ApiError(404, "Producto no encontrado.");
    if (add && !f.exists) {
      tx.set(favRef, { createdAt: FieldValue.serverTimestamp() });
      tx.update(productRef, { favoritesCount: FieldValue.increment(1) });
    } else if (!add && f.exists) {
      tx.delete(favRef);
      tx.update(productRef, { favoritesCount: FieldValue.increment(-1) });
    }
  });
  return { ok: true };
}

export const POST = handle<Ctx>(async (req, { params }) => toggle(req, (await params).id, true));
export const DELETE = handle<Ctx>(async (req, { params }) => toggle(req, (await params).id, false));
