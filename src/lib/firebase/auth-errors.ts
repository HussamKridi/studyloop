/** Maps Firebase Auth error codes to Spanish messages. */
const MESSAGES: Record<string, string> = {
  "auth/invalid-email": "El correo electrónico no es válido.",
  "auth/user-disabled": "Esta cuenta está suspendida.",
  "auth/user-not-found": "No existe ninguna cuenta con ese correo.",
  "auth/wrong-password": "La contraseña no es correcta.",
  "auth/invalid-credential": "El correo o la contraseña no son correctos.",
  "auth/email-already-in-use": "Ya existe una cuenta con ese correo.",
  "auth/weak-password": "La contraseña debe tener al menos 8 caracteres.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
  "auth/popup-closed-by-user": "Has cerrado la ventana de Google antes de terminar.",
  "auth/popup-blocked": "El navegador ha bloqueado la ventana emergente. Permítela e inténtalo de nuevo.",
  "auth/network-request-failed": "Error de conexión. Comprueba tu conexión a internet.",
  "auth/requires-recent-login": "Por seguridad, vuelve a iniciar sesión antes de hacer este cambio.",
  "auth/missing-password": "Introduce tu contraseña.",
  "auth/unauthorized-domain": "Este dominio no está autorizado en Firebase Authentication.",
  "auth/operation-not-allowed": "Este método de acceso no está activado en Firebase.",
};

export function authErrorMessage(e: unknown) {
  const code = (e as { code?: string })?.code;
  return (code && MESSAGES[code]) || "No se ha podido completar la operación. Inténtalo de nuevo.";
}
