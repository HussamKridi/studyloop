import "server-only";
import { adminApp, adminDb } from "@/lib/firebase/admin";
import { DEFAULT_CATEGORIES } from "@/lib/constants";
import indexes from "./firestore-indexes.json";

type IndexField = { fieldPath: string; order?: string; arrayConfig?: string };

/**
 * One-time project setup, run with the server's service account:
 *  - creates the composite Firestore indexes the app's queries need
 *  - writes the default categories if none exist
 * Safe to run repeatedly (existing indexes/categories are left alone).
 */
export async function runSetup() {
  const app = adminApp();
  const projectId = app.options.projectId ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const token = (await app.options.credential!.getAccessToken()).access_token;
  const results: { index: string; status: string }[] = [];

  for (const ix of indexes.indexes as { collectionGroup: string; queryScope: string; fields: IndexField[] }[]) {
    const label = `${ix.collectionGroup}(${ix.fields.map((f) => f.fieldPath).join(",")})`;
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/collectionGroups/${ix.collectionGroup}/indexes`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ queryScope: ix.queryScope, fields: ix.fields }),
      },
    );
    if (res.ok) results.push({ index: label, status: "creating" });
    else if (res.status === 409) results.push({ index: label, status: "exists" });
    else results.push({ index: label, status: `error ${res.status}: ${(await res.text()).slice(0, 200)}` });
  }

  const db = adminDb();
  const cats = await db.collection("categories").limit(1).get();
  if (cats.empty) {
    const batch = db.batch();
    for (const { id, ...c } of DEFAULT_CATEGORIES) batch.set(db.collection("categories").doc(id), { ...c, active: true });
    await batch.commit();
  }
  await db.collection("meta").doc("setup").set({ ranAt: new Date(), results }, { merge: true });
  return { indexes: results, categoriesSeeded: cats.empty };
}
