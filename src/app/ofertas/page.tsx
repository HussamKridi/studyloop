import type { Metadata } from "next";
import { ExploreView } from "@/components/explore/ExploreView";
import type { SP } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Ofertas",
  description: "Descuentos en libros, tecnología, papelería y material de estudio.",
  alternates: { canonical: "/ofertas" },
};

export default async function DealsPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <ExploreView
      title="Ofertas"
      subtitle="Productos con descuento sobre su precio original"
      searchParams={await searchParams}
      base={{ deals: true }}
    />
  );
}
