import type { Metadata } from "next";
import { ExploreView } from "@/components/explore/ExploreView";
import type { SP } from "@/lib/search-params";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const q = (await searchParams).q;
  return {
    title: q ? `Buscar “${q}”` : "Explorar productos",
    description: "Explora libros, apuntes originales, papelería, tecnología y material universitario.",
    alternates: { canonical: "/explorar" },
  };
}

export default async function ExplorePage({ searchParams }: { searchParams: Promise<SP> }) {
  return <ExploreView title="Explorar productos" subtitle="Material nuevo y de segunda mano para estudiar" searchParams={await searchParams} />;
}
