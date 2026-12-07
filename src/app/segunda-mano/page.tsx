import { Leaf } from "lucide-react";
import type { Metadata } from "next";
import { ExploreView } from "@/components/explore/ExploreView";
import type { SP } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Segunda mano",
  description: "Libros y material de estudio de segunda mano en buen estado. Dale una segunda vida a tus materiales.",
  alternates: { canonical: "/segunda-mano" },
};

export default async function SecondHandPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <ExploreView
      title="Segunda mano"
      subtitle="Dale una segunda vida a tus materiales."
      searchParams={await searchParams}
      base={{ type: "segunda-mano" }}
      hero={
        <div className="mb-8 flex items-center gap-4 rounded-3xl bg-eco-50 p-5 sm:p-6">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-eco-600"><Leaf className="size-6" /></span>
          <p className="text-sm text-ink-700">Reutilizar material académico ahorra dinero y recursos. Todo lo que ves aquí ya ha tenido un primer dueño y está listo para seguir siendo útil.</p>
        </div>
      }
    />
  );
}
