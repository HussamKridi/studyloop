import { Eye, GraduationCap, Heart, MapPin, Package, ShieldCheck, Truck, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductActions, ReportButton } from "@/components/product/ProductActions";
import { ProductRail } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { Avatar, SectionHeader, Stars } from "@/components/ui/primitives";
import { DEFAULT_CATEGORIES, SITE, conditionLabel, levelLabel } from "@/lib/constants";
import { discountPct, formatPrice, timeAgo } from "@/lib/format";
import { getProduct, getSimilar } from "@/lib/server/catalog";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  if (!p || p.status === "removed") return { title: "Producto no encontrado" };
  const description = `${formatPrice(p.price)} · ${conditionLabel(p.condition)} · ${p.city}. ${p.description.slice(0, 140)}`;
  const image = p.images[0]?.startsWith("/") ? `${SITE.url}${p.images[0]}` : p.images[0];
  return {
    title: p.title,
    description,
    alternates: { canonical: `/producto/${p.id}` },
    openGraph: { title: p.title, description, images: image ? [{ url: image }] : [], type: "website" },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).id);
  if (!p || p.status === "removed") notFound();
  const similar = await getSimilar(p);
  const off = discountPct(p.price, p.originalPrice);
  const cat = DEFAULT_CATEGORIES.find((c) => c.id === p.categoryId);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.description,
    image: p.images.map((i) => (i.startsWith("/") ? `${SITE.url}${i}` : i)),
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    offers: {
      "@type": "Offer",
      price: p.price.toFixed(2),
      priceCurrency: "EUR",
      itemCondition: p.isNew ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
      availability: p.status === "active" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      url: `${SITE.url}/producto/${p.id}`,
    },
  };

  return (
    <div className="container-page py-6 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-ink-500" aria-label="Ruta de navegación">
        <Link href="/" className="hover:text-ink-900">Inicio</Link> /
        {cat && <><Link href={`/categorias/${cat.id}`} className="hover:text-ink-900">{cat.name}</Link> /</>}
        {p.subcategory && <><Link href={`/categorias/${p.categoryId}?sub=${encodeURIComponent(p.subcategory)}`} className="hover:text-ink-900">{p.subcategory}</Link> /</>}
        <span className="line-clamp-1 text-ink-700">{p.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <ProductGallery images={p.images} title={p.title} />

        <div className="lg:sticky lg:top-36 lg:self-start">
          <div className="flex flex-wrap gap-2">
            <span className={p.isNew ? "rounded-full bg-ink-900 px-3 py-1 text-xs font-bold text-white" : "rounded-full bg-eco-50 px-3 py-1 text-xs font-bold text-eco-600"}>
              {p.isNew ? "Nuevo" : "Segunda mano"}
            </span>
            <span className="rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-700">{conditionLabel(p.condition)}</span>
            {p.brand && <span className="rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-700">{p.brand}</span>}
          </div>
          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{p.title}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className={off ? "text-3xl font-extrabold text-sale-500" : "text-3xl font-extrabold"}>{formatPrice(p.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-ink-400 line-through">{formatPrice(p.originalPrice!)}</span>
                <span className="rounded-full bg-sale-50 px-2.5 py-1 text-xs font-bold text-sale-500">-{off}%</span>
              </>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500">
            <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {p.city}</span>
            <span className="inline-flex items-center gap-1"><Eye className="size-3.5" /> {p.views} visitas</span>
            <span className="inline-flex items-center gap-1"><Heart className="size-3.5" /> {p.favoritesCount} favoritos</span>
            <span>Publicado {timeAgo(p.createdAt)}</span>
          </div>

          <div className="mt-6">
            <ProductActions product={p} />
          </div>

          <div className="mt-6 divide-y divide-ink-100 rounded-2xl border border-ink-100">
            <div className="flex gap-3 p-4">
              {p.delivery === "en_persona" ? <Users className="size-5 shrink-0 text-brand-600" /> : <Truck className="size-5 shrink-0 text-brand-600" />}
              <div className="text-sm">
                <p className="font-semibold">
                  {p.delivery === "envio" && "Envío a domicilio"}
                  {p.delivery === "en_persona" && "Entrega en persona"}
                  {p.delivery === "ambas" && "Envío o entrega en persona"}
                </p>
                <p className="text-ink-500">
                  {p.delivery !== "en_persona" && (p.shippingCost ? `Gastos de envío: ${formatPrice(p.shippingCost)}. ` : "Envío gratis. ")}
                  {p.delivery !== "envio" && `Recogida en ${p.city}${p.university ? ` o en ${p.university}` : ""}.`}
                </p>
              </div>
            </div>
            <div className="flex gap-3 p-4">
              <ShieldCheck className="size-5 shrink-0 text-brand-600" />
              <p className="text-sm text-ink-500">El pago se acuerda con el vendedor (en persona o con el envío). Nunca compartas tus contraseñas ni datos bancarios por mensaje.</p>
            </div>
          </div>

          <Link href={`/vendedor/${p.seller.username}`} className="mt-6 flex items-center gap-4 rounded-2xl border border-ink-100 p-4 transition hover:border-ink-900">
            <Avatar name={p.seller.displayName} src={p.seller.photoURL} size={52} />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{p.seller.displayName}</p>
              <p className="text-xs text-ink-500">@{p.seller.username}</p>
              <div className="mt-1"><Stars value={p.seller.ratingAvg} count={p.seller.ratingCount} /></div>
            </div>
            <span className="text-sm font-semibold text-brand-600">Ver perfil</span>
          </Link>
        </div>
      </div>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div>
          <h2 className="text-lg font-bold">Descripción</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-700">{p.description}</p>
          <div className="mt-6"><ReportButton targetType="product" targetId={p.id} /></div>
        </div>
        <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 text-sm">
          {[
            ["Categoría", cat?.name ?? "—"],
            ["Subcategoría", p.subcategory ?? "—"],
            ["Estado", conditionLabel(p.condition)],
            ["Marca", p.brand ?? "—"],
            ["Nivel educativo", levelLabel(p.educationLevel) || "—"],
            ["Universidad o centro", p.university ?? "—"],
            ["Ubicación", p.city],
            ["Unidades", String(p.quantity)],
          ].map(([k, v]) => (
            <div key={k} className="bg-white p-4">
              <dt className="flex items-center gap-1.5 text-xs text-ink-500">
                {k === "Nivel educativo" ? <GraduationCap className="size-3.5" /> : k === "Unidades" ? <Package className="size-3.5" /> : null}
                {k}
              </dt>
              <dd className="mt-0.5 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {similar.length > 0 && (
        <section className="mt-16">
          <SectionHeader title="Productos similares" href={`/categorias/${p.categoryId}`} />
          <ProductRail products={similar} />
        </section>
      )}
    </div>
  );
}
