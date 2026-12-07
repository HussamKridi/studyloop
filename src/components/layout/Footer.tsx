import Link from "next/link";
import { Logo } from "@/components/ui/primitives";
import { DEFAULT_CATEGORIES, SITE } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-20 bg-ink-950 pb-24 text-white/70 lg:pb-0">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{SITE.tagline} Compra y vende material de estudio nuevo y de segunda mano con estudiantes, docentes y tiendas.</p>
          <p className="mt-6 max-w-sm rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed">
            En StudyLoop no se permite la venta de libros pirateados, PDF protegidos por derechos de autor, exámenes filtrados ni copias no autorizadas de material académico.
          </p>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-bold text-white">Categorías</h3>
          <ul className="space-y-2.5 text-sm">
            {DEFAULT_CATEGORIES.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link href={`/categorias/${c.id}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-bold text-white">Comprar y vender</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/explorar" className="hover:text-white">Explorar productos</Link></li>
            <li><Link href="/segunda-mano" className="hover:text-white">Segunda mano</Link></li>
            <li><Link href="/ofertas" className="hover:text-white">Ofertas</Link></li>
            <li><Link href="/vender" className="hover:text-white">Vender un producto</Link></li>
            <li><Link href="/#como-funciona" className="hover:text-white">Cómo funciona</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-bold text-white">Tu cuenta</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/cuenta" className="hover:text-white">Mi cuenta</Link></li>
            <li><Link href="/cuenta/compras" className="hover:text-white">Mis compras</Link></li>
            <li><Link href="/cuenta/mensajes" className="hover:text-white">Mensajes</Link></li>
            <li><Link href="/normas" className="hover:text-white">Normas de la comunidad</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex h-14 items-center justify-between text-xs">
          <span>© {new Date().getFullYear()} StudyLoop</span>
          <span>Hecho para estudiantes</span>
        </div>
      </div>
    </footer>
  );
}
