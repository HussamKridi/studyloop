import { orderedDocs } from "@/lib/server/query";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { DEFAULT_CATEGORIES } from "@/lib/constants";
import { adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, readJson, requireAdmin } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";

const category = z.object({
  id: z.string().regex(/^[a-z0-9-]{2,40}$/, "El identificador solo puede contener minúsculas, números y guiones."),
  name: z.string().trim().min(2).max(80),
  icon: z.string().max(40).default("Shapes"),
  description: z.string().trim().max(160).default(""),
  gradient: z.string().max(80).default("from-violet-500 to-indigo-600"),
  subcategories: z.array(z.string().trim().min(1).max(80)).max(40),
  order: z.number().int().min(0).max(999),
  active: z.boolean().default(true),
});

export const GET = handle(async (req) => {
  await requireAdmin(req);
  const snap = { docs: await orderedDocs(adminDb().collection("categories"), "order", "asc", 500) };
  return { categories: (snap.docs.length === 0) ? DEFAULT_CATEGORIES : snap.docs.map((d) => plain({ id: d.id, ...d.data() })), seeded: !(snap.docs.length === 0) };
});

/** Create or replace a category. */
export const PUT = handle(async (req) => {
  await requireAdmin(req);
  const c = category.parse(await readJson(req));
  const { id, ...data } = c;
  await adminDb().collection("categories").doc(id).set(data);
  revalidatePath("/", "layout");
  return { ok: true };
});

export const DELETE = handle(async (req) => {
  await requireAdmin(req);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) throw new ApiError(400, "Falta la categoría.");
  const used = await adminDb().collection("products").where("categoryId", "==", id).where("status", "==", "active").limit(1).get();
  if (!used.empty) throw new ApiError(409, "Hay productos activos en esta categoría. Desactívala en lugar de eliminarla.");
  await adminDb().collection("categories").doc(id).delete();
  revalidatePath("/", "layout");
  return { ok: true };
});
