import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { adminAuth, adminDb, NotConfiguredError } from "@/lib/firebase/admin";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export type AuthedUser = { uid: string; email?: string; emailVerified: boolean; admin: boolean };

/** Verifies the Firebase ID token sent as `Authorization: Bearer <token>`. */
export async function requireUser(req: Request, opts: { allowSuspended?: boolean } = {}): Promise<AuthedUser> {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new ApiError(401, "Debes iniciar sesión.");
  let decoded;
  try {
    decoded = await adminAuth().verifyIdToken(token, true);
  } catch (e) {
    if (e instanceof NotConfiguredError) throw e;
    throw new ApiError(401, "Tu sesión ha caducado. Vuelve a iniciar sesión.");
  }
  if (!opts.allowSuspended) {
    const u = await adminDb().collection("users").doc(decoded.uid).get();
    if (u.exists && u.get("suspended") === true) {
      throw new ApiError(403, "Tu cuenta está suspendida. Contacta con soporte.");
    }
  }
  return {
    uid: decoded.uid,
    email: decoded.email,
    emailVerified: Boolean(decoded.email_verified),
    admin: decoded.admin === true,
  };
}

/** Admin role lives in a Firebase custom claim set with scripts/set-admin.ts. */
export async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  if (!user.admin) throw new ApiError(403, "No tienes permisos de administrador.");
  return user;
}

export function handle<C = unknown>(fn: (req: Request, ctx: C) => Promise<unknown>) {
  return async (req: Request, ctx: C) => {
    try {
      const data = await fn(req, ctx);
      return NextResponse.json(data ?? { ok: true });
    } catch (e) {
      if (e instanceof ApiError) return NextResponse.json({ error: e.message }, { status: e.status });
      if (e instanceof NotConfiguredError)
        return NextResponse.json(
          { error: "El servidor todavía no está conectado a Firebase. Revisa la configuración." },
          { status: 503 },
        );
      if (e instanceof ZodError)
        return NextResponse.json(
          { error: e.issues[0]?.message || "Datos no válidos.", issues: e.issues },
          { status: 400 },
        );
      console.error(e);
      return NextResponse.json({ error: "Se ha producido un error inesperado." }, { status: 500 });
    }
  };
}

export async function readJson(req: Request) {
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, "Petición no válida.");
  }
}

export async function notify(userId: string, n: { type: string; title: string; body: string; link: string }) {
  const { FieldValue } = await import("firebase-admin/firestore");
  await adminDb().collection("notifications").add({
    userId,
    ...n,
    read: false,
    createdAt: FieldValue.serverTimestamp(),
  });
}
