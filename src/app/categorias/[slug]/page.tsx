import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExploreView } from "@/components/explore/ExploreView";
import { CategoryIcon } from "@/components/ui/primitives";
import { cn } from "@/lib/format";
import { getCategories } from "@/lib/server/catalog";
import type { SP } from "@/lib/search-params";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getCategories()).find((x) => x.id === slug);
  if (!c) return { title: "Categoría no encontrada" };
  return {
    title: c.name,
    description: `${c.description}. Compra y vende ${c.name.toLowerCase()} nuevos y de segunda mano en StudyLoop.`,
    alternates: { canonical: `/categorias/${c.id}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const c = (await getCategories()).find((x) => x.id === slug);
  if (!c) notFound();
  return (
    <ExploreView
      title={c.name}
      subtitle={c.description}
      searchParams={await searchParams}
      base={{ category: c.id }}
      hero={
        <div className={cn("mb-8 flex items-center gap-4 rounded-3xl bg-gradient-to-br p-5 text-white sm:p-7", c.gradient)}>
          <span className="grid size-14 place-items-center rounded-2xl bg-white/20"><CategoryIcon name={c.icon} className="size-7" /></span>
          <p className="text-sm font-medium text-white/90">{c.subcategories.join(" · ")}</p>
        </div>
      }
    />
  );
}
