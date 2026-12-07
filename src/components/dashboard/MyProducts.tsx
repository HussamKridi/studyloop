"use client";

import { Eye, Heart, MoreHorizontal, PackagePlus, Pause, Pencil, Play, Tag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/providers/ToastProvider";
import { EmptyState, ProductImage } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import { PRODUCT_STATUS_LABELS, conditionLabel } from "@/lib/constants";
import { cn, formatPrice, timeAgo } from "@/lib/format";
import type { Product } from "@/lib/types";
import { PageTitle } from "./DashboardNav";
import { ErrorBox, ListSkeleton } from "./States";
import { useApi } from "./useApi";

const STATUS_STYLE: Record<string, string> = {
  active: "bg-eco-50 text-eco-600",
  paused: "bg-amber-50 text-amber-700",
  sold: "bg-ink-100 text-ink-600",
  removed: "bg-sale-50 text-sale-500",
};

const TABS = [
  { id: "all", label: "Todos" },
  { id: "active", label: "Activos" },
  { id: "paused", label: "Pausados" },
  { id: "sold", label: "Vendidos" },
];

function Row({ p, onChange }: { p: Product; onChange: () => void }) {
  const toast = useToast();
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);

  const act = async (body: Record<string, unknown>, msg: string) => {
    setBusy(true);
    setMenu(false);
    try {
      await api(`/api/products/${p.id}`, { method: "PATCH", body });
      toast(msg);
      onChange();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setMenu(false);
    if (!window.confirm(`¿Eliminar “${p.title}”? Esta acción no se puede deshacer.`)) return;
    setBusy(true);
    try {
      await api(`/api/products/${p.id}`, { method: "DELETE" });
      toast("Anuncio eliminado");
      onChange();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className={cn("flex gap-4 rounded-2xl border border-ink-100 p-3 sm:p-4", busy && "opacity-60")}>
      <Link href={`/producto/${p.id}`} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-ink-50 sm:size-24">
        <ProductImage src={p.images[0]} alt={p.title} sizes="96px" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/producto/${p.id}`} className="line-clamp-2 text-sm font-semibold hover:underline">{p.title}</Link>
          <div className="relative">
            <button onClick={() => setMenu((m) => !m)} className="grid size-8 place-items-center rounded-full hover:bg-ink-100" aria-label="Acciones">
              <MoreHorizontal className="size-4" />
            </button>
            {menu && (
              <div className="absolute right-0 top-9 z-20 w-56 rounded-2xl border border-ink-100 bg-white p-1.5 shadow-(--shadow-lift)">
                {p.status !== "removed" && (
                  <Link href={`/cuenta/productos/${p.id}/editar`} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink-50"><Pencil className="size-4" /> Editar</Link>
                )}
                {p.status === "active" && (
                  <button onClick={() => act({ action: "pause" }, "Anuncio pausado")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink-50"><Pause className="size-4" /> Pausar</button>
                )}
                {(p.status === "paused" || p.status === "sold") && (
                  <button onClick={() => act({ action: "activate" }, "Anuncio activado")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink-50"><Play className="size-4" /> Activar</button>
                )}
                {p.status === "active" && (
                  <button onClick={() => act({ action: "sold" }, "Marcado como vendido")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink-50"><Tag className="size-4" /> Marcar como vendido</button>
                )}
                {p.status !== "removed" && (
                  <button
                    onClick={() => {
                      const v = window.prompt("Unidades disponibles", String(p.quantity));
                      if (v === null) return setMenu(false);
                      const n = Number(v);
                      if (!Number.isInteger(n) || n < 0 || n > 999) return toast("Introduce un número entre 0 y 999", "error");
                      void act({ action: "quantity", quantity: n }, "Cantidad actualizada");
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink-50"
                  >
                    <PackagePlus className="size-4" /> Cambiar cantidad
                  </button>
                )}
                <button onClick={remove} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-sale-500 hover:bg-sale-50"><Trash2 className="size-4" /> Eliminar</button>
              </div>
            )}
          </div>
        </div>
        <p className="mt-1 text-sm font-extrabold">{formatPrice(p.price)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
          <span className={cn("rounded-full px-2 py-0.5 font-bold", STATUS_STYLE[p.status])}>{PRODUCT_STATUS_LABELS[p.status]}</span>
          <span>{conditionLabel(p.condition)}</span>
          <span>{p.quantity} uds.</span>
          <span className="inline-flex items-center gap-1"><Eye className="size-3.5" />{p.views}</span>
          <span className="inline-flex items-center gap-1"><Heart className="size-3.5" />{p.favoritesCount}</span>
          <span>{timeAgo(p.createdAt)}</span>
        </div>
      </div>
    </li>
  );
}

export function MyProducts() {
  const { data, error, loading, reload } = useApi<{ products: Product[] }>("/api/products/mine");
  const [tab, setTab] = useState("all");
  const list = (data?.products ?? []).filter((p) => tab === "all" || p.status === tab);
  const totals = (data?.products ?? []).reduce((a, p) => ({ views: a.views + p.views, favs: a.favs + p.favoritesCount }), { views: 0, favs: 0 });

  return (
    <>
      <PageTitle title="Mis productos" subtitle={data ? `${totals.views} visitas · ${totals.favs} favoritos en total` : undefined} action={<Link href="/vender" className="btn-brand btn-sm">Vender un producto</Link>} />
      <div className="mb-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn("chip", tab === t.id && "chip-active")}>
            {t.label} {data && <span className="opacity-60">{t.id === "all" ? data.products.length : data.products.filter((p) => p.status === t.id).length}</span>}
          </button>
        ))}
      </div>
      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorBox text={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState icon={<PackagePlus className="size-6" />} title="No hay productos aquí" text="Publica tu primer producto en menos de 2 minutos." action={<Link href="/vender" className="btn-brand">Vender un producto</Link>} />
      ) : (
        <ul className="space-y-3">
          {list.map((p) => <Row key={p.id} p={p} onChange={reload} />)}
        </ul>
      )}
    </>
  );
}
