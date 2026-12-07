// Deletes every document created by `npm run seed -- --samples`.
import { getFirestore } from "firebase-admin/firestore";
import { SAMPLE_USERS } from "../src/lib/sample-data";
import { app } from "./_admin";

const db = getFirestore(app);
for (const col of ["products", "users"]) {
  const snap = await db.collection(col).where("sample", "==", true).get();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
  console.log(`${col}: ${snap.size} eliminados`);
}
const b = db.batch();
SAMPLE_USERS.forEach((u) => b.delete(db.collection("usernames").doc(u.username)));
await b.commit();
