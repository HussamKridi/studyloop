// Usage: npm run set-admin -- persona@correo.com [--remove]
import { getAuth } from "firebase-admin/auth";
import { app } from "./_admin";

const email = process.argv[2];
const remove = process.argv.includes("--remove");
if (!email) {
  console.error("Uso: npm run set-admin -- correo@ejemplo.com [--remove]");
  process.exit(1);
}
const auth = getAuth(app);
const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: !remove });
await auth.revokeRefreshTokens(user.uid); // force a fresh token with the new claim
console.log(`${remove ? "Quitado" : "Concedido"} rol de administrador a ${email} (${user.uid}). Debe volver a iniciar sesión.`);
