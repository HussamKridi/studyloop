import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/AuthForms";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Crear cuenta", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell title="Crear cuenta" subtitle="Empieza a comprar y vender material de estudio.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
