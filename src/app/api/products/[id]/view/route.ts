import { FieldValue } from "firebase-admin/firestore";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { handle } from "@/lib/server/api";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handle<Ctx>(async (_req, { params }) => {
  if (!isAdminConfigured()) return { ok: false };
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return { ok: false };
  const ref = adminDb().collection("products").doc(id);
  try {
    await ref.update({ views: FieldValue.increment(1) });
  } catch {
    /* missing product: ignore */
  }
  return { ok: true };
});
