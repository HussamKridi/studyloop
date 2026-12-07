import { adminDb } from "@/lib/firebase/admin";
import { handle, requireAdmin } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";

export const GET = handle(async (req) => {
  await requireAdmin(req);
  const status = new URL(req.url).searchParams.get("status");
  let q: FirebaseFirestore.Query = adminDb().collection("orders");
  if (status) q = q.where("status", "==", status);
  const snap = await q.orderBy("createdAt", "desc").limit(200).get();
  return { orders: snap.docs.map((d) => plain({ id: d.id, ...d.data() })) };
});
