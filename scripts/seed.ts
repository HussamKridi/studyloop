// Writes default categories and, with --samples, the sample catalogue to Firestore.
// Usage: npm run seed            (categories only)
//        npm run seed -- --samples
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { DEFAULT_CATEGORIES } from "../src/lib/constants";
import { searchTokens } from "../src/lib/format";
import { SAMPLE_PRODUCTS, SAMPLE_USERS } from "../src/lib/sample-data";
import { app } from "./_admin";

const db = getFirestore(app);
const batch = db.batch();
for (const { id, ...c } of DEFAULT_CATEGORIES) batch.set(db.collection("categories").doc(id), { ...c, active: true });

if (process.argv.includes("--samples")) {
  for (const u of SAMPLE_USERS) {
    batch.set(db.collection("users").doc(u.uid), { ...u, suspended: false, createdAt: Timestamp.fromDate(new Date(u.createdAt)), sample: true });
    batch.set(db.collection("usernames").doc(u.username), { uid: u.uid });
  }
  for (const { id, ...p } of SAMPLE_PRODUCTS) {
    batch.set(db.collection("products").doc(id), {
      ...p,
      searchKeywords: searchTokens(p.title, p.brand, p.subcategory, p.university, p.city),
      createdAt: Timestamp.fromDate(new Date(p.createdAt)),
      updatedAt: FieldValue.serverTimestamp(),
      sample: true,
    });
  }
}
await batch.commit();
console.log(`Categorías: ${DEFAULT_CATEGORIES.length}${process.argv.includes("--samples") ? `, usuarios de ejemplo: ${SAMPLE_USERS.length}, productos de ejemplo: ${SAMPLE_PRODUCTS.length}` : ""}.`);
