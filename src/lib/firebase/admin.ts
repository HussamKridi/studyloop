import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

/**
 * Firebase Admin SDK — server only. Credentials come from environment
 * variables and are never bundled into client code.
 *
 * Accepted configuration (first match wins):
 *  - FIREBASE_SERVICE_ACCOUNT_BASE64: base64 of the service-account JSON
 *  - FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY
 *  - FIRESTORE_EMULATOR_HOST (local emulators, project id only)
 */
function loadCredentials() {
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (b64) {
    const json = JSON.parse(b64.trim().startsWith("{") ? b64 : Buffer.from(b64, "base64").toString("utf8"));
    return { projectId: json.project_id as string, credential: cert(json) };
  }
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
  if (FIREBASE_PROJECT_ID && FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY) {
    return {
      projectId: FIREBASE_PROJECT_ID,
      credential: cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    };
  }
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return { projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-studyloop" };
  }
  return null;
}

let app: App | null = null;
let checked = false;

function init(): App | null {
  if (checked) return app;
  checked = true;
  const creds = loadCredentials();
  if (!creds) return null;
  app =
    getApps()[0] ??
    initializeApp({
      ...creds,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  return app;
}

export const isAdminConfigured = () => init() !== null;

export class NotConfiguredError extends Error {
  constructor() {
    super("Firebase Admin no está configurado");
  }
}

export function adminApp() {
  const a = init();
  if (!a) throw new NotConfiguredError();
  return a;
}
export const adminDb = () => getFirestore(adminApp());
export const adminAuth = () => getAuth(adminApp());
export const adminStorage = () => getStorage(adminApp());

/** Preview mode: read-only sample catalogue when Firebase is not configured. */
export const isDemoMode = () =>
  !isAdminConfigured() && process.env.NEXT_PUBLIC_DEMO_MODE === "true";
