// Shared Firebase Admin bootstrap for CLI scripts (reads .env.local).
import { readFileSync, existsSync } from "node:fs";
import { cert, initializeApp, type AppOptions } from "firebase-admin/app";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}

const opts: AppOptions = {};
if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
  const json = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64.trim().startsWith("{") ? process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 : Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, "base64").toString("utf8"));
  opts.credential = cert(json);
  opts.projectId = json.project_id;
} else if (process.env.FIREBASE_PRIVATE_KEY) {
  opts.credential = cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  });
  opts.projectId = process.env.FIREBASE_PROJECT_ID;
} else if (process.env.FIRESTORE_EMULATOR_HOST) {
  opts.projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-studyloop";
} else {
  console.error("Faltan credenciales de Firebase Admin. Revisa .env.local (ver .env.example).");
  process.exit(1);
}
export const app = initializeApp(opts);
