import { SearchX } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="container-page max-w-xl py-20">
      <EmptyState icon={<SearchX className="size-6" />} title="Página no encontrada" text="Puede que el enlace sea incorrecto o que el producto ya no esté disponible." action={<Link href="/explorar" className="btn-primary">Explorar productos</Link>} />
    </div>
  );
}
