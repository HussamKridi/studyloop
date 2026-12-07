import { orderedDocs } from "@/lib/server/query";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, notify, readJson, requireUser } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";
import type { Order, Product, PublicProfile } from "@/lib/types";
import { checkoutInput } from "@/lib/validation";

/**
 * Creates one order per seller. Prices, stock and delivery options are read
 * from Firestore inside a transaction — the client cart is never trusted.
 * Orders start as "pendiente" with paymentStatus "offline": no payment is
 * processed here. A future provider (e.g. Stripe) would set paymentMethod
 * "online" and only its verified webhook may mark an order as paid.
 */
export const POST = handle(async (req) => {
  const user = await requireUser(req);
  if (!user.emailVerified) throw new ApiError(403, "Verifica tu correo electrónico antes de comprar.");
  const input = checkoutInput.parse(await readJson(req));
  const db = adminDb();

  const qtyById = new Map<string, number>();
  for (const i of input.items) qtyById.set(i.productId, (qtyById.get(i.productId) ?? 0) + i.quantity);

  const orderIds = await db.runTransaction(async (tx) => {
    const refs = [...qtyById.keys()].map((id) => db.collection("products").doc(id));
    const snaps = await tx.getAll(...refs);
    const products = snaps.map((s) => {
      if (!s.exists) throw new ApiError(409, "Uno de los productos ya no existe. Revisa tu carrito.");
      return plain<Product>({ id: s.id, ...s.data() });
    });

    const bySeller = new Map<string, Product[]>();
    for (const p of products) {
      if (p.status !== "active") throw new ApiError(409, `“${p.title}” ya no está disponible.`);
      if (p.sellerId === user.uid) throw new ApiError(400, "No puedes comprar tus propios productos.");
      if (qtyById.get(p.id)! > p.quantity) throw new ApiError(409, `Solo quedan ${p.quantity} unidades de “${p.title}”.`);
      bySeller.set(p.sellerId, [...(bySeller.get(p.sellerId) ?? []), p]);
    }

    const buyerSnap = await tx.get(db.collection("users").doc(user.uid));
    const sellerSnaps = await tx.getAll(...[...bySeller.keys()].map((id) => db.collection("users").doc(id)));
    const buyer = plain<PublicProfile>(buyerSnap.data() ?? {});
    const sellers = new Map(sellerSnaps.map((s) => [s.id, plain<PublicProfile>(s.data() ?? {})]));

    const ids: string[] = [];
    const now = Timestamp.now();
    for (const [sellerId, items] of bySeller) {
      const fulfillment = input.fulfillment[sellerId];
      if (!fulfillment) throw new ApiError(400, "Elige cómo quieres recibir cada pedido.");
      for (const p of items) {
        if (p.delivery !== "ambas" && p.delivery !== fulfillment)
          throw new ApiError(400, `“${p.title}” solo admite ${p.delivery === "envio" ? "envío" : "entrega en persona"}.`);
      }
      if (fulfillment === "envio" && !input.shippingAddress) throw new ApiError(400, "Indica la dirección de envío.");

      const orderItems = items.map((p) => ({
        productId: p.id,
        title: p.title,
        image: p.images[0] ?? null,
        price: p.price,
        quantity: qtyById.get(p.id)!,
      }));
      const subtotal = Math.round(orderItems.reduce((n, i) => n + i.price * i.quantity, 0) * 100) / 100;
      const shippingCost = fulfillment === "envio" ? Math.max(0, ...items.map((p) => p.shippingCost ?? 0)) : 0;
      const seller = sellers.get(sellerId);
      const ref = db.collection("orders").doc();
      tx.set(ref, {
        buyerId: user.uid,
        sellerId,
        participants: [user.uid, sellerId],
        productIds: orderItems.map((i) => i.productId),
        buyer: { displayName: buyer.displayName ?? "", username: buyer.username ?? "" },
        seller: { displayName: seller?.displayName ?? "", username: seller?.username ?? "" },
        items: orderItems,
        subtotal,
        shippingCost,
        total: Math.round((subtotal + shippingCost) * 100) / 100,
        fulfillment,
        paymentMethod: "offline",
        paymentStatus: "offline",
        status: "pendiente",
        shippingAddress: fulfillment === "envio" ? input.shippingAddress : null,
        note: input.note,
        statusHistory: [{ status: "pendiente", at: now, by: user.uid }],
        reviewed: false,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      for (const p of items) {
        const left = p.quantity - qtyById.get(p.id)!;
        tx.update(db.collection("products").doc(p.id), {
          quantity: left,
          ...(left === 0 ? { status: "sold" } : {}),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
      ids.push(ref.id);
    }
    return { ids, sellers: [...bySeller.keys()] };
  });

  await Promise.all(
    orderIds.sellers.map((sid) =>
      notify(sid, { type: "order", title: "¡Nuevo pedido!", body: "Tienes un pedido pendiente de confirmar.", link: "/cuenta/ventas" }),
    ),
  );
  return { orderIds: orderIds.ids };
});

export const GET = handle(async (req) => {
  const user = await requireUser(req, { allowSuspended: true });
  const role = new URL(req.url).searchParams.get("role") === "seller" ? "sellerId" : "buyerId";
  const snap = { docs: await orderedDocs(adminDb().collection("orders").where(role, "==", user.uid), "createdAt", "desc", 100) };
  return { orders: snap.docs.map((d) => plain<Order>({ id: d.id, ...d.data() })) };
});
