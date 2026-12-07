import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/components/auth/AuthForms";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell title="Recuperar contraseña" subtitle="Te enviaremos un enlace para crear una nueva.">
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthShell>
  );
}
