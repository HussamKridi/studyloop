import type { Metadata } from "next";
import Link from "next/link";
import { CategoryIcon } from "@/components/ui/primitives";
import { cn } from "@/lib/format";
import { getCategories } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Categorías",
  description: "Todas las categorías de material de estudio en StudyLoop.",
  alternates: { canonical: "/categorias" },
};

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Categorías</h1>
      <p className="mt-1 text-ink-500">Todo lo que necesitas para estudiar, organizado.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-3xl border border-ink-100 bg-white transition hover:shadow-(--shadow-lift)">
            <Link href={`/categorias/${c.id}`} className={cn("flex items-center gap-4 bg-gradient-to-br p-5 text-white", c.gradient)}>
              <span className="grid size-12 place-items-center rounded-2xl bg-white/20 backdrop-blur"><CategoryIcon name={c.icon} className="size-6" /></span>
              <div>
                <h2 className="text-lg font-bold leading-tight">{c.name}</h2>
                <p className="text-xs text-white/80">{c.description}</p>
              </div>
            </Link>
            <ul className="flex flex-wrap gap-2 p-5">
              {c.subcategories.map((s) => (
                <li key={s}>
                  <Link href={`/categorias/${c.id}?sub=${encodeURIComponent(s)}`} className="chip h-8 text-xs">{s}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
