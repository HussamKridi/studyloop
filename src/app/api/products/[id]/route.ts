import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, readJson, requireUser } from "@/lib/server/api";
import { deleteProductImages, getOwnedProduct, ownsImage, productFields } from "@/lib/server/products";
import { productInput } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

const actionInput = z.object({
  action: z.enum(["pause", "activate", "sold", "quantity"]),
  quantity: z.number().int().min(0).max(999).optional(),
});

export const GET = handle<Ctx>(async (req, { params }) => {
  const user = await requireUser(req);
  const { product } = await getOwnedProduct((await params).id, user.uid, user.admin);
  return { product };
});

export const PATCH = handle<Ctx>(async (req, { params }) => {
  const user = await requireUser(req);
  const { ref, product } = await getOwnedProduct((await params).id, user.uid);
  if (product.status === "removed") throw new ApiError(403, "Este producto ha sido retirado por moderación.");
  const body = await readJson(req);

  if (body && typeof body === "object" && "action" in body) {
    const a = actionInput.parse(body);
    const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
    if (a.action === "pause") update.status = "paused";
    if (a.action === "sold") update.status = "sold";
    if (a.action === "activate") {
      if (product.quantity < 1) throw new ApiError(400, "Añade unidades disponibles antes de reactivar el anuncio.");
      update.status = "active";
    }
    if (a.action === "quantity") {
      if (a.quantity == null) throw new ApiError(400, "Indica la cantidad.");
      update.quantity = a.quantity;
      if (a.quantity === 0 && product.status === "active") update.status = "sold";
    }
    await ref.update(update);
    return { ok: true };
  }

  const input = productInput.parse(body);
  for (const url of input.images) {
    if (!product.images.includes(url) && !ownsImage(url, user.uid)) throw new ApiError(400, "Imagen no válida.");
  }
  const removedImages = product.images.filter((u) => !input.images.includes(u));
  await ref.update({ ...(await productFields(input)), updatedAt: FieldValue.serverTimestamp() });
  await deleteProductImages(removedImages, user.uid);
  return { ok: true };
});

export const DELETE = handle<Ctx>(async (req, { params }) => {
  const user = await requireUser(req);
  const { ref, product } = await getOwnedProduct((await params).id, user.uid);
  const open = await adminDb()
    .collection("orders")
    .where("sellerId", "==", user.uid)
    .where("productIds", "array-contains", product.id)
    .where("status", "in", ["pendiente", "confirmado", "preparando_envio", "enviado"])
    .limit(1)
    .get();
  if (!open.empty) throw new ApiError(409, "Este producto tiene pedidos en curso. Puedes pausarlo en lugar de eliminarlo.");
  await ref.delete();
  await deleteProductImages(product.images, user.uid);
  return { ok: true };
});
