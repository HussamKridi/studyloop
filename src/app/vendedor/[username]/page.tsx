import { CalendarDays, GraduationCap, MapPin, PackageOpen, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportButton } from "@/components/product/ProductActions";
import { ProductGrid } from "@/components/product/ProductCard";
import { Avatar, EmptyState, Stars } from "@/components/ui/primitives";
import { formatDate, timeAgo } from "@/lib/format";
import { getProfileByUsername, getSellerProducts, getSellerReviews } from "@/lib/server/catalog";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await getProfileByUsername((await params).username);
  if (!u) return { title: "Usuario no encontrado" };
  return {
    title: `${u.displayName} (@${u.username})`,
    description: u.bio ?? `Productos a la venta de ${u.displayName} en StudyLoop.`,
    alternates: { canonical: `/vendedor/${u.username}` },
  };
}

export default async function SellerPage({ params }: Props) {
  const u = await getProfileByUsername((await params).username);
  if (!u || u.suspended) notFound();
  const [products, reviews] = await Promise.all([getSellerProducts(u.uid), getSellerReviews(u.uid)]);

  return (
    <div className="container-page py-8">
      {/* Only public fields are rendered: no email, phone or address. */}
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={u.displayName} src={u.photoURL} size={88} className="ring-4 ring-white/10" />
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold sm:text-3xl">{u.displayName}</h1>
            <p className="text-sm text-white/60">@{u.username}</p>
            <div className="mt-2 [&_*]:!text-white"><Stars value={u.ratingAvg} count={u.ratingCount} size="md" /></div>
            {u.bio && <p className="mt-3 max-w-2xl text-sm text-white/80">{u.bio}</p>}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/70">
              {u.city && <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{u.city}</span>}
              {u.university && <span className="inline-flex items-center gap-1.5"><GraduationCap className="size-3.5" />{u.university}</span>}
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" />En StudyLoop desde {formatDate(u.createdAt)}</span>
              <span className="inline-flex items-center gap-1.5"><ShoppingBag className="size-3.5" />{u.salesCount} ventas</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        <section>
          <h2 className="mb-5 text-xl font-extrabold">Productos en venta <span className="text-ink-400">({products.length})</span></h2>
          {products.length ? (
            <ProductGrid products={products} />
          ) : (
            <EmptyState icon={<PackageOpen className="size-6" />} title="Sin productos activos" text="Este usuario no tiene productos a la venta ahora mismo." />
          )}
        </section>
        <aside>
          <h2 className="mb-5 text-xl font-extrabold">Valoraciones</h2>
          {reviews.length === 0 && <p className="text-sm text-ink-500">Todavía no tiene valoraciones.</p>}
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-2xl border border-ink-100 p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={r.buyer.displayName} src={r.buyer.photoURL} size={32} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{r.buyer.displayName}</p>
                    <Stars value={r.rating} showValue={false} />
                  </div>
                  <span className="text-xs text-ink-400">{timeAgo(r.createdAt)}</span>
                </div>
                <p className="mt-2 text-sm text-ink-700">{r.comment}</p>
                <p className="mt-2 text-[11px] font-semibold text-eco-600">✓ Compra verificada</p>
              </li>
            ))}
          </ul>
          <div className="mt-6"><ReportButton targetType="user" targetId={u.uid} /></div>
        </aside>
      </div>
    </div>
  );
}
