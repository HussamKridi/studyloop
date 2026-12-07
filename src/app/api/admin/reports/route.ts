import { orderedDocs } from "@/lib/server/query";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "@/lib/firebase/admin";
import { handle, readJson, requireAdmin } from "@/lib/server/api";
import { plain } from "@/lib/server/serialize";

export const GET = handle(async (req) => {
  await requireAdmin(req);
  const status = new URL(req.url).searchParams.get("status") ?? "open";
  const snap = { docs: await orderedDocs(adminDb().collection("reports").where("status", "==", status), "createdAt", "desc", 200) };
  return { reports: snap.docs.map((d) => plain({ id: d.id, ...d.data() })) };
});

export const PATCH = handle(async (req) => {
  const admin = await requireAdmin(req);
  const { id, status } = z.object({ id: z.string(), status: z.enum(["resolved", "dismissed", "open"]) }).parse(await readJson(req));
  await adminDb().collection("reports").doc(id).update({ status, reviewedBy: admin.uid, reviewedAt: FieldValue.serverTimestamp() });
  return { ok: true };
});
