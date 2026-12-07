import { Camera, HandCoins, Leaf, PackageCheck, Recycle, Search, ShoppingCart, Sparkles, Tag } from "lucide-react";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { ProductRail } from "@/components/product/ProductCard";
import { CategoryIcon, EmptyState, SectionHeader } from "@/components/ui/primitives";
import { cn } from "@/lib/format";
import { getCategories, getHomeSections } from "@/lib/server/catalog";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, s] = await Promise.all([getCategories(), getHomeSections()]);

  return (
    <>
      <Hero />

      {/* Category shortcuts */}
      <section className="container-page -mt-px pt-10 sm:pt-14">
        <SectionHeader title="Compra por categoría" href="/categorias" linkText="Todas las categorías" />
        <div className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categorias/${c.id}`}
              className="group relative flex w-36 shrink-0 flex-col justify-between overflow-hidden rounded-3xl border border-ink-100 bg-ink-50 p-4 transition hover:-translate-y-1 hover:shadow-(--shadow-lift) sm:w-auto"
            >
              <span className={cn("grid size-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition group-hover:scale-110", c.gradient)}>
                <CategoryIcon name={c.icon} className="size-6" />
              </span>
              <span className="mt-6 text-sm font-bold leading-tight text-ink-900">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {s.total === 0 ? (
        <section className="container-page mt-14">
          <EmptyState
            icon={<Sparkles className="size-6" />}
            title="Aún no hay productos publicados"
            text="Sé la primera persona en publicar material de estudio en StudyLoop."
            action={<Link href="/vender" className="btn-brand">Vender un producto</Link>}
          />
        </section>
      ) : (
        <>
          <section className="container-page mt-14">
            <SectionHeader title="Tendencias" subtitle="Lo más visto y guardado esta semana" href="/explorar" />
            <ProductRail products={s.trending} />
          </section>

          {/* Second hand */}
          <section className="mt-16 bg-eco-50/70 py-14">
            <div className="container-page">
              <div className="mb-8 grid items-end gap-6 lg:grid-cols-[1fr_auto]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-eco-600">
                    <Leaf className="size-3.5" /> Segunda mano
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">Dale una segunda vida a tus materiales.</h2>
                  <p className="mt-2 max-w-2xl text-ink-600">
                    Cada libro reutilizado ahorra papel, agua y dinero. Encuentra material en buen estado de estudiantes de tu ciudad o de tu misma universidad.
                  </p>
                </div>
                <div className="flex gap-6 text-sm">
                  <div><p className="text-2xl font-extrabold text-eco-600">-60 %</p><p className="text-ink-500">precio medio</p></div>
                  <div><p className="text-2xl font-extrabold text-eco-600"><Recycle className="inline size-6" /></p><p className="text-ink-500">menos residuos</p></div>
                </div>
              </div>
              <ProductRail products={s.secondHand} />
              <div className="mt-8 text-center">
                <Link href="/segunda-mano" className="btn-outline">Ver toda la segunda mano</Link>
              </div>
            </div>
          </section>

          {s.deals.length > 0 && (
            <section className="container-page mt-16">
              <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-sale-500 to-orange-400 p-6 text-white sm:flex-row sm:items-center sm:p-8">
                <div>
                  <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white/80"><Tag className="size-4" /> Ofertas</p>
                  <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Descuentos para la vuelta a clase</h2>
                </div>
                <Link href="/ofertas" className="btn bg-white text-ink-900 hover:bg-ink-100">Ver todas las ofertas</Link>
              </div>
              <ProductRail products={s.deals} />
            </section>
          )}

          <section className="container-page mt-16">
            <SectionHeader title="Recién publicados" subtitle="Las últimas novedades del marketplace" href="/explorar?orden=recientes" />
            <ProductRail products={s.recent} />
          </section>
        </>
      )}

      {/* How it works */}
      <section id="como-funciona" className="container-page mt-20 scroll-mt-32">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">Cómo funciona</h2>
          <p className="mt-2 text-ink-500">Comprar y vender material de estudio nunca fue tan sencillo.</p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">Para comprar</p>
            <ol className="mt-6 space-y-6">
              {[
                { icon: Search, t: "Encuentra lo que necesitas.", d: "Busca por asignatura, universidad, estado o precio." },
                { icon: ShoppingCart, t: "Compra de forma sencilla.", d: "Elige envío o entrega en persona y confirma tu pedido." },
                { icon: PackageCheck, t: "Recibe tu material y empieza a estudiar.", d: "Sigue el estado del pedido y valora al vendedor." },
              ].map((x, i) => (
                <li key={i} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600"><x.icon className="size-5" /></span>
                  <div>
                    <p className="font-bold"><span className="text-ink-400">{i + 1}.</span> {x.t}</p>
                    <p className="text-sm text-ink-500">{x.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-3xl bg-ink-900 p-6 text-white sm:p-8">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-300">Para vender</p>
            <ol className="mt-6 space-y-6">
              {[
                { icon: Camera, t: "Haz unas fotos.", d: "Sube varias imágenes desde el móvil o el ordenador." },
                { icon: Tag, t: "Pon tu precio.", d: "Indica el estado, la ubicación y cómo quieres entregarlo." },
                { icon: HandCoins, t: "Vende y cobra.", d: "Gestiona pedidos, responde mensajes y recibe valoraciones." },
              ].map((x, i) => (
                <li key={i} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-brand-300"><x.icon className="size-5" /></span>
                  <div>
                    <p className="font-bold"><span className="text-white/40">{i + 1}.</span> {x.t}</p>
                    <p className="text-sm text-white/60">{x.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/vender" className="btn-brand mt-8">Publicar en menos de 2 minutos</Link>
          </div>
        </div>
      </section>
    </>
  );
}
