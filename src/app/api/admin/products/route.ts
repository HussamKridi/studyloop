import { orderedDocs } from "@/lib/server/query";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "@/lib/firebase/admin";
import { handle, notify, readJson, requireAdmin } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";
import type { Product } from "@/lib/types";

export const GET = handle(async (req) => {
  await requireAdmin(req);
  const status = new URL(req.url).searchParams.get("status");
  let q: FirebaseFirestore.Query = adminDb().collection("products");
  if (status) q = q.where("status", "==", status);
  const snap = { docs: await orderedDocs(q, "createdAt", "desc", 300) };
  return { products: snap.docs.map((d) => plain<Product>({ id: d.id, ...d.data() })) };
});

const input = z.object({
  id: z.string().min(1),
  action: z.enum(["remove", "restore", "feature", "unfeature"]),
  reason: z.string().max(300).optional(),
});

export const PATCH = handle(async (req) => {
  const admin = await requireAdmin(req);
  const { id, action, reason } = input.parse(await readJson(req));
  const ref = adminDb().collection("products").doc(id);
  const snap = await ref.get();
  const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
  if (action === "remove") Object.assign(update, { status: "removed", removedBy: admin.uid, removedReason: reason ?? null, featured: false });
  if (action === "restore") Object.assign(update, { status: "paused", removedBy: null, removedReason: null });
  if (action === "feature") update.featured = true;
  if (action === "unfeature") update.featured = false;
  await ref.update(update);
  if (action === "remove" && snap.exists) {
    await notify(snap.get("sellerId"), {
      type: "moderation",
      title: "Anuncio retirado",
      body: `“${snap.get("title")}” se ha retirado por incumplir las normas.${reason ? ` Motivo: ${reason}` : ""}`,
      link: "/cuenta/productos",
    });
  }
  return { ok: true };
});
