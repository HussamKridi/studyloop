"use client";

import { sendEmailVerification } from "firebase/auth";
import { Lock, MailWarning } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { EmptyState, Spinner } from "@/components/ui/primitives";
import { NotConfigured } from "./AuthShell";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading, configured } = useAuth();
  const pathname = usePathname();
  if (!configured)
    return (
      <div className="container-page max-w-xl py-16">
        <NotConfigured />
      </div>
    );
  if (loading)
    return (
      <div className="grid min-h-[50vh] place-items-center text-ink-400">
        <Spinner className="size-7" />
      </div>
    );
  if (!user)
    return (
      <div className="container-page max-w-xl py-16">
        <EmptyState
          icon={<Lock className="size-6" />}
          title="Inicia sesión para continuar"
          text="Necesitas una cuenta de StudyLoop para acceder a esta sección."
          action={
            <div className="flex gap-2">
              <Link href={`/acceso?next=${encodeURIComponent(pathname)}`} className="btn-primary">Iniciar sesión</Link>
              <Link href={`/registro?next=${encodeURIComponent(pathname)}`} className="btn-outline">Crear cuenta</Link>
            </div>
          }
        />
      </div>
    );
  return <>{children}</>;
}

export function VerifyEmailBanner() {
  const { user } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  if (!user || user.emailVerified) return null;
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center">
      <MailWarning className="size-5 shrink-0" />
      <p className="flex-1">Verifica tu correo electrónico para poder publicar productos y hacer pedidos. Después de verificarlo, recarga la página.</p>
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await sendEmailVerification(user, { url: `${window.location.origin}/cuenta` });
            toast("Te hemos enviado el correo de verificación");
          } catch {
            toast("Espera un momento antes de volver a enviarlo", "error");
          } finally {
            setBusy(false);
          }
        }}
        className="btn-outline btn-sm border-amber-300 bg-white"
      >
        Reenviar correo
      </button>
      <button
        onClick={async () => {
          await user.reload();
          await user.getIdToken(true);
          window.location.reload();
        }}
        className="btn-ghost btn-sm"
      >
        Ya lo he verificado
      </button>
    </div>
  );
}
