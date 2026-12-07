import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { ApiError, handle, readJson, requireUser } from "@/lib/server/api";
import { runSetup } from "@/lib/server/setup";
import { ensureProfile, syncSellerSnippet } from "@/lib/server/users";
import { profileInput } from "@/lib/validation";

export const GET = handle(async (req) => {
  const user = await requireUser(req, { allowSuspended: true });
  const profile = await ensureProfile(user.uid);
  // Bootstrap admins listed in ADMIN_EMAILS (server-only env var). Requires a verified email.
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  let isAdmin = user.admin;
  let claimsUpdated = false;
  if (!isAdmin && user.email && user.emailVerified && admins.includes(user.email.toLowerCase())) {
    const record = await adminAuth().getUser(user.uid);
    await adminAuth().setCustomUserClaims(user.uid, { ...(record.customClaims ?? {}), admin: true });
    isAdmin = true;
    claimsUpdated = true;
    // First admin sign-in: create Firestore indexes and default categories.
    await runSetup().catch((e) => console.error("setup failed", e));
  }
  return { profile, email: user.email ?? null, isAdmin, claimsUpdated };
});

export const PATCH = handle(async (req) => {
  const user = await requireUser(req);
  const input = profileInput.parse(await readJson(req));
  const db = adminDb();
  const ref = db.collection("users").doc(user.uid);

  await db.runTransaction(async (tx) => {
    const current = await tx.get(ref);
    if (!current.exists) throw new ApiError(404, "Perfil no encontrado.");
    const oldUsername = current.get("username") as string;
    if (input.username !== oldUsername) {
      const nameRef = db.collection("usernames").doc(input.username);
      const taken = await tx.get(nameRef);
      if (taken.exists && taken.get("uid") !== user.uid) throw new ApiError(409, "Ese nombre de usuario ya está en uso.");
      tx.set(nameRef, { uid: user.uid });
      tx.delete(db.collection("usernames").doc(oldUsername));
    }
    tx.update(ref, {
      displayName: input.displayName,
      username: input.username,
      university: input.university,
      city: input.city,
      bio: input.bio,
      ...(input.photoURL !== undefined ? { photoURL: input.photoURL } : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
  await syncSellerSnippet(user.uid);
  return { ok: true };
});
