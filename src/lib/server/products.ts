import "server-only";
import { del } from "@vercel/blob";
import { adminDb } from "@/lib/firebase/admin";
import { searchTokens } from "@/lib/format";
import type { Product } from "@/lib/types";
import type { ProductInput } from "@/lib/validation";
import { ApiError } from "./api";
import { getCategories } from "./catalog";
import { plain } from "./serialize";

export async function productFields(input: ProductInput) {
  const cats = await getCategories();
  const cat = cats.find((c) => c.id === input.categoryId);
  if (!cat) throw new ApiError(400, "La categoría no existe.");
  if (input.subcategory && !cat.subcategories.includes(input.subcategory))
    throw new ApiError(400, "La subcategoría no pertenece a la categoría elegida.");
  const { legalAccepted: _legal, ...rest } = input;
  void _legal;
  return {
    ...rest,
    isNew: input.condition === "nuevo",
    shippingCost: input.delivery === "en_persona" ? 0 : input.shippingCost,
    searchKeywords: searchTokens(input.title, input.brand, input.subcategory, cat.name, input.university, input.city),
  };
}

export async function getOwnedProduct(id: string, uid: string, admin = false) {
  const ref = adminDb().collection("products").doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw new ApiError(404, "Producto no encontrado.");
  const p = plain<Product>({ id, ...snap.data() });
  if (p.sellerId !== uid && !admin) throw new ApiError(403, "No puedes modificar este producto.");
  return { ref, product: p };
}

/** Path of an uploaded image inside our storage, e.g. "products/{uid}/x.jpg". */
function imagePath(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith(".public.blob.vercel-storage.com")) return decodeURIComponent(u.pathname.slice(1));
    const m = u.pathname.match(/\/o\/([^?]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}

export const ownsImage = (url: string, uid: string) => imagePath(url)?.startsWith(`products/${uid}/`) ?? false;

/** Best-effort cleanup of the seller's own uploaded images. */
export async function deleteProductImages(urls: string[], uid: string) {
  const mine = urls.filter((u) => ownsImage(u, uid) && new URL(u).hostname.endsWith(".public.blob.vercel-storage.com"));
  if (!mine.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  await del(mine).catch(() => {});
}
