import { orderedDocs } from "@/lib/server/query";
import { adminDb } from "@/lib/firebase/admin";
import { handle, requireUser } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";
import type { Product } from "@/lib/types";

export const GET = handle(async (req) => {
  const user = await requireUser(req, { allowSuspended: true });
  const snap = { docs: await orderedDocs(adminDb().collection("products").where("sellerId", "==", user.uid), "createdAt", "desc", 200) };
  return { products: snap.docs.map((d) => plain<Product>({ id: d.id, ...d.data() })) };
});
