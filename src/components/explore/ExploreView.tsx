import { SearchX } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/primitives";
import { getCategories, listProducts } from "@/lib/server/catalog";
import { parseFilters, type SP } from "@/lib/search-params";
import type { ProductFilters } from "@/lib/types";
import { ActiveFilterChips, FiltersMobile, FiltersSidebar, SortSelect } from "./Filters";

export async function ExploreView({
  title,
  subtitle,
  searchParams,
  base = {},
  hero,
}: {
  title: string;
  subtitle?: string;
  searchParams: SP;
  base?: ProductFilters;
  hero?: React.ReactNode;
}) {
  const filters = parseFilters(searchParams, base);
  const [categories, products] = await Promise.all([getCategories(), listProducts(filters)]);
  const shown = products.slice(0, 120);

  return (
    <div className="container-page py-6 sm:py-8">
      {hero}
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{filters.q ? `Resultados para “${filters.q}”` : title}</h1>
        {subtitle && !filters.q && <p className="text-sm text-ink-500">{subtitle}</p>}
      </div>
      <div className="flex gap-8">
        <Suspense>
          <FiltersSidebar categories={categories} lockedCategory={base.category} lockedType={Boolean(base.type)} />
        </Suspense>
        <div className="min-w-0 flex-1">
          <div className="sticky top-[7.5rem] z-20 -mx-4 mb-5 flex items-center justify-between gap-3 bg-white/90 px-4 py-2 backdrop-blur lg:static lg:mx-0 lg:bg-transparent lg:p-0">
            <div className="flex items-center gap-3">
              <Suspense>
                <FiltersMobile categories={categories} lockedCategory={base.category} lockedType={Boolean(base.type)} />
              </Suspense>
              <p className="text-sm text-ink-500">
                <span className="font-bold text-ink-900">{products.length}</span> {products.length === 1 ? "producto" : "productos"}
              </p>
            </div>
            <Suspense>
              <SortSelect />
            </Suspense>
          </div>
          <div className="mb-5">
            <Suspense>
              <ActiveFilterChips />
            </Suspense>
          </div>
          {shown.length ? (
            <ProductGrid products={shown} priorityCount={4} />
          ) : (
            <EmptyState
              icon={<SearchX className="size-6" />}
              title="No hemos encontrado productos"
              text="Prueba con otras palabras o quita algún filtro."
              action={<Link href="/explorar" className="btn-outline">Ver todos los productos</Link>}
            />
          )}
        </div>
      </div>
    </div>
  );
}
