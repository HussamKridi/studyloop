"use client";

import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page max-w-xl py-20">
      <EmptyState icon={<AlertTriangle className="size-6" />} title="Algo ha salido mal" text="Se ha producido un error al cargar esta página. Inténtalo de nuevo en unos segundos." action={<button onClick={reset} className="btn-primary">Reintentar</button>} />
    </div>
  );
}
