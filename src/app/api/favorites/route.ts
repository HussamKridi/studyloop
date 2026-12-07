import { orderedDocs } from "@/lib/server/query";
import { adminDb } from "@/lib/firebase/admin";
import { handle, requireUser } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";
import type { Product } from "@/lib/types";

export const GET = handle(async (req) => {
  const user = await requireUser(req, { allowSuspended: true });
  const db = adminDb();
  const favs = { docs: await orderedDocs(db.collection("users").doc(user.uid).collection("favorites"), "createdAt", "desc", 300) };
  const ids = favs.docs.map((d) => d.id);
  if (new URL(req.url).searchParams.get("idsOnly")) return { ids };
  const refs = ids.map((id) => db.collection("products").doc(id));
  const snaps = refs.length ? await db.getAll(...refs) : [];
  const products = snaps
    .filter((s) => s.exists && s.get("status") !== "removed")
    .map((s) => plain<Product>({ id: s.id, ...s.data() }));
  return { ids, products };
});
