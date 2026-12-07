import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/AuthForms";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Iniciar sesión", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell title="Iniciar sesión" subtitle="Bienvenido de nuevo. Accede para comprar, vender y chatear.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
