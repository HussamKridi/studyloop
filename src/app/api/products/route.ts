import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, readJson, requireUser } from "@/lib/server/api";
import { ownsImage, productFields } from "@/lib/server/products";
import { getProfile, sellerSnippet } from "@/lib/server/users";
import { productInput } from "@/lib/validation";

export const POST = handle(async (req) => {
  const user = await requireUser(req);
  if (!user.emailVerified) throw new ApiError(403, "Verifica tu correo electrónico antes de publicar productos.");
  const input = productInput.parse(await readJson(req));
  // Images must live in the seller's own storage folder.
  for (const url of input.images) {
    if (!ownsImage(url, user.uid)) throw new ApiError(400, "Imagen no válida.");
  }
  const profile = await getProfile(user.uid);
  const ref = adminDb().collection("products").doc();
  await ref.set({
    ...(await productFields(input)),
    sellerId: user.uid,
    seller: sellerSnippet(profile),
    status: "active",
    featured: false,
    views: 0,
    favoritesCount: 0,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  revalidatePath("/");
  return { id: ref.id };
});
