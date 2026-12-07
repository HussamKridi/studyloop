import { adminDb } from "@/lib/firebase/admin";
import { handle, requireAdmin } from "@/lib/server/api";

export const GET = handle(async (req) => {
  await requireAdmin(req);
  const db = adminDb();
  const count = async (q: FirebaseFirestore.Query) => (await q.count().get()).data().count;
  const [users, products, active, orders, pending, delivered, openReports] = await Promise.all([
    count(db.collection("users")),
    count(db.collection("products")),
    count(db.collection("products").where("status", "==", "active")),
    count(db.collection("orders")),
    count(db.collection("orders").where("status", "==", "pendiente")),
    count(db.collection("orders").where("status", "==", "entregado")),
    count(db.collection("reports").where("status", "==", "open")),
  ]);
  const gmv = (await db.collection("orders").where("status", "==", "entregado").aggregate({ total: (await import("firebase-admin/firestore")).AggregateField.sum("total") }).get()).data().total ?? 0;
  return { users, products, active, orders, pending, delivered, openReports, gmv };
});
