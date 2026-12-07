import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { orderStatusLabel, type OrderStatus } from "@/lib/constants";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, notify, readJson, requireUser } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";
import type { Order } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };
type Role = "buyer" | "seller" | "admin";

/** Allowed status transitions per role. Anything else is rejected server-side. */
function allowed(order: Order, role: Role, to: OrderStatus): boolean {
  const from = order.status;
  const ship = order.fulfillment === "envio";
  if (to === "cancelado") {
    if (role === "admin") return from !== "entregado" && from !== "cancelado";
    if (role === "seller") return from === "pendiente" || from === "confirmado";
    return from === "pendiente" || from === "confirmado";
  }
  if (role === "seller") {
    if (from === "pendiente" && to === "confirmado") return true;
    if (ship && from === "confirmado" && to === "preparando_envio") return true;
    if (ship && (from === "preparando_envio" || from === "confirmado") && to === "enviado") return true;
  }
  if (role === "buyer") {
    // Only the buyer can confirm reception.
    if (ship && from === "enviado" && to === "entregado") return true;
    if (!ship && from === "confirmado" && to === "entregado") return true;
  }
  return false;
}

const input = z.object({
  status: z.enum(["confirmado", "preparando_envio", "enviado", "entregado", "cancelado"]),
});

export const PATCH = handle<Ctx>(async (req, { params }) => {
  const user = await requireUser(req);
  const { id } = await params;
  const { status: to } = input.parse(await readJson(req));
  const db = adminDb();
  const ref = db.collection("orders").doc(id);

  const order = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new ApiError(404, "Pedido no encontrado.");
    const o = plain<Order>({ id, ...snap.data() });
    const role: Role | null = o.sellerId === user.uid ? "seller" : o.buyerId === user.uid ? "buyer" : user.admin ? "admin" : null;
    if (!role) throw new ApiError(403, "No tienes acceso a este pedido.");
    if (!allowed(o, role, to)) throw new ApiError(409, `No puedes cambiar el pedido de “${orderStatusLabel(o.status)}” a “${orderStatusLabel(to)}”.`);

    // Reads before writes.
    const productSnaps = to === "cancelado" ? await tx.getAll(...o.items.map((i) => db.collection("products").doc(i.productId))) : [];

    tx.update(ref, {
      status: to,
      statusHistory: FieldValue.arrayUnion({ status: to, at: Timestamp.now(), by: user.uid }),
      updatedAt: FieldValue.serverTimestamp(),
    });
    if (to === "cancelado") {
      productSnaps.forEach((ps, k) => {
        if (!ps.exists) return;
        const restore: Record<string, unknown> = { quantity: FieldValue.increment(o.items[k].quantity) };
        if (ps.get("status") === "sold" && ps.get("quantity") === 0) restore.status = "active";
        tx.update(ps.ref, restore);
      });
    }
    if (to === "entregado") tx.update(db.collection("users").doc(o.sellerId), { salesCount: FieldValue.increment(1) });
    return o;
  });

  const other = user.uid === order.sellerId ? order.buyerId : order.sellerId;
  const link = other === order.sellerId ? "/cuenta/ventas" : "/cuenta/compras";
  await notify(other, {
    type: "order",
    title: `Pedido ${orderStatusLabel(to).toLowerCase()}`,
    body: `${order.items[0]?.title ?? "Tu pedido"}${order.items.length > 1 ? ` y ${order.items.length - 1} más` : ""}`,
    link,
  });
  return { ok: true };
});
