import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { normalize } from "@/lib/format";
import type { PublicProfile, SellerSnippet } from "@/lib/types";
import { ApiError } from "./api";
import { plain } from "./serialize";

function baseUsername(seed: string) {
  const b = normalize(seed).replace(/[^a-z0-9._]/g, "").slice(0, 18);
  return b.length >= 3 ? b : `estudiante${b}`;
}

/** Creates the public profile + private record on first sign-in. Idempotent. */
export async function ensureProfile(uid: string): Promise<PublicProfile> {
  const db = adminDb();
  const ref = db.collection("users").doc(uid);
  const existing = await ref.get();
  if (existing.exists) return plain<PublicProfile>({ uid, ...existing.data() });

  const authUser = await adminAuth().getUser(uid);
  const seed = authUser.displayName || authUser.email?.split("@")[0] || "estudiante";
  const base = baseUsername(seed);

  return db.runTransaction(async (tx) => {
    const again = await tx.get(ref);
    if (again.exists) return plain<PublicProfile>({ uid, ...again.data() });
    let username = base;
    for (let i = 0; i < 6; i++) {
      const taken = await tx.get(db.collection("usernames").doc(username));
      if (!taken.exists) break;
      username = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
    }
    const profile = {
      uid,
      username,
      displayName: authUser.displayName || seed,
      photoURL: authUser.photoURL || null,
      university: null,
      city: null,
      bio: null,
      ratingAvg: 0,
      ratingCount: 0,
      salesCount: 0,
      suspended: false,
      createdAt: FieldValue.serverTimestamp(),
    };
    tx.set(ref, profile);
    tx.set(db.collection("usernames").doc(username), { uid });
    tx.set(db.collection("userPrivate").doc(uid), {
      email: authUser.email ?? null,
      createdAt: FieldValue.serverTimestamp(),
    });
    return plain<PublicProfile>({ ...profile, createdAt: new Date().toISOString() });
  });
}

export async function getProfile(uid: string): Promise<PublicProfile> {
  const snap = await adminDb().collection("users").doc(uid).get();
  if (!snap.exists) throw new ApiError(404, "Usuario no encontrado.");
  return plain<PublicProfile>({ uid, ...snap.data() });
}

export const sellerSnippet = (p: PublicProfile): SellerSnippet => ({
  uid: p.uid,
  username: p.username,
  displayName: p.displayName,
  photoURL: p.photoURL ?? null,
  ratingAvg: p.ratingAvg ?? 0,
  ratingCount: p.ratingCount ?? 0,
});

/** Keeps the denormalised seller data on listings in sync after profile/rating changes. */
export async function syncSellerSnippet(uid: string) {
  const db = adminDb();
  const profile = await getProfile(uid);
  const snap = await db.collection("products").where("sellerId", "==", uid).get();
  const snippet = sellerSnippet(profile);
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = db.batch();
    snap.docs.slice(i, i + 400).forEach((d) => batch.update(d.ref, { seller: snippet }));
    await batch.commit();
  }
}
