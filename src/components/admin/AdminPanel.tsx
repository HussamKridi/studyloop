"use client";

import { BarChart3, Flag, FolderTree, Package, Receipt, ShieldAlert, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { ErrorBox, ListSkeleton } from "@/components/dashboard/States";
import { useApi } from "@/components/dashboard/useApi";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar, EmptyState, ProductImage, Stars } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import { PRODUCT_STATUS_LABELS, REPORT_REASONS, orderStatusLabel, type CategoryDef } from "@/lib/constants";
import { cn, formatDateTime, formatPrice, timeAgo } from "@/lib/format";
import type { Order, Product, PublicProfile } from "@/lib/types";

const TABS = [
  { id: "stats", label: "Resumen", icon: BarChart3 },
  { id: "reports", label: "Denuncias", icon: Flag },
  { id: "products", label: "Productos", icon: Package },
  { id: "users", label: "Usuarios", icon: Users },
  { id: "categories", label: "Categorías", icon: FolderTree },
  { id: "orders", label: "Pedidos", icon: Receipt },
] as const;
type Tab = (typeof TABS)[number]["id"];

function useAction() {
  const toast = useToast();
  return async (fn: () => Promise<unknown>, ok: string, after?: () => void) => {
    try {
      await fn();
      toast(ok);
      after?.();
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };
}

function Stats() {
  const { data, error } = useApi<Record<string, number>>("/api/admin/stats");
  if (error) return <ErrorBox text={error} />;
  if (!data) return <ListSkeleton rows={2} />;
  const cards = [
    ["Usuarios", data.users],
    ["Productos", data.products],
    ["Productos activos", data.active],
    ["Pedidos", data.orders],
    ["Pedidos pendientes", data.pending],
    ["Pedidos entregados", data.delivered],
    ["Denuncias abiertas", data.openReports],
    ["Volumen entregado", formatPrice(data.gmv)],
  ];
  return (
    <>
    <SetupButton />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(([k, v]) => (
        <div key={k} className="rounded-2xl border border-ink-100 p-5">
          <p className="text-xs font-semibold text-ink-500">{k}</p>
          <p className="mt-2 text-2xl font-extrabold">{v}</p>
        </div>
      ))}
    </div>
    </>
  );
}

function SetupButton() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ index: string; status: string }[] | null>(null);
  return (
    <div className="mb-6 rounded-2xl border border-ink-100 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex-1 text-sm text-ink-600">Configuración de la base de datos: índices de Firestore y categorías por defecto.</p>
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const r = await api<{ indexes: { index: string; status: string }[] }>("/api/admin/setup", { method: "POST", body: {} });
              setOut(r.indexes);
              toast("Configuración ejecutada");
            } catch (e) {
              toast(errorMessage(e), "error");
            } finally {
              setBusy(false);
            }
          }}
          className="btn-outline btn-sm"
        >
          {busy ? "Configurando…" : "Configurar base de datos"}
        </button>
      </div>
      {out && (
        <ul className="mt-3 space-y-1 text-xs text-ink-500">
          {out.map((r) => <li key={r.index}><span className="font-mono">{r.index}</span> — {r.status === "exists" ? "ya existe" : r.status === "creating" ? "creándose (tarda unos minutos)" : r.status}</li>)}
        </ul>
      )}
    </div>
  );
}

type ReportRow = { id: string; targetType: string; targetId: string; targetTitle?: string; reason: string; details: string; createdAt: string };

function Reports() {
  const [status, setStatus] = useState("open");
  const { data, error, reload } = useApi<{ reports: ReportRow[] }>(`/api/admin/reports?status=${status}`);
  const run = useAction();
  return (
    <>
      <div className="mb-4 flex gap-2">
        {[["open", "Abiertas"], ["resolved", "Resueltas"], ["dismissed", "Descartadas"]].map(([id, l]) => (
          <button key={id} onClick={() => setStatus(id)} className={cn("chip", status === id && "chip-active")}>{l}</button>
        ))}
      </div>
      {error ? <ErrorBox text={error} /> : !data ? <ListSkeleton /> : data.reports.length === 0 ? (
        <EmptyState icon={<Flag className="size-6" />} title="No hay denuncias" />
      ) : (
        <ul className="space-y-3">
          {data.reports.map((r) => (
            <li key={r.id} className="rounded-2xl border border-ink-100 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold">{REPORT_REASONS.find((x) => x.id === r.reason)?.label ?? r.reason}</p>
                <span className="text-xs text-ink-400">{timeAgo(r.createdAt)}</span>
              </div>
              <p className="mt-1 text-sm">
                {r.targetType === "product" ? "Anuncio" : "Usuario"}:{" "}
                {r.targetType === "product" ? <Link href={`/producto/${r.targetId}`} className="font-semibold text-brand-600 hover:underline" target="_blank">{r.targetTitle ?? r.targetId}</Link> : <span className="font-semibold">{r.targetTitle ?? r.targetId}</span>}
              </p>
              {r.details && <p className="mt-2 rounded-xl bg-ink-50 p-3 text-sm text-ink-600">{r.details}</p>}
              {status === "open" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.targetType === "product" && (
                    <button
                      onClick={() =>
                        run(async () => {
                          await api("/api/admin/products", { method: "PATCH", body: { id: r.targetId, action: "remove", reason: REPORT_REASONS.find((x) => x.id === r.reason)?.label } });
                          await api("/api/admin/reports", { method: "PATCH", body: { id: r.id, status: "resolved" } });
                        }, "Anuncio retirado", reload)
                      }
                      className="btn-primary btn-sm bg-sale-500 hover:bg-sale-500/90"
                    >
                      Retirar anuncio
                    </button>
                  )}
                  {r.targetType === "user" && (
                    <button
                      onClick={() =>
                        window.confirm("¿Suspender a este usuario? Se pausarán sus anuncios y no podrá iniciar sesión.") &&
                        run(async () => {
                          await api("/api/admin/users", { method: "PATCH", body: { uid: r.targetId, suspended: true } });
                          await api("/api/admin/reports", { method: "PATCH", body: { id: r.id, status: "resolved" } });
                        }, "Usuario suspendido", reload)
                      }
                      className="btn-primary btn-sm bg-sale-500 hover:bg-sale-500/90"
                    >
                      Suspender usuario
                    </button>
                  )}
                  <button onClick={() => run(() => api("/api/admin/reports", { method: "PATCH", body: { id: r.id, status: "resolved" } }), "Marcada como resuelta", reload)} className="btn-outline btn-sm">Resolver</button>
                  <button onClick={() => run(() => api("/api/admin/reports", { method: "PATCH", body: { id: r.id, status: "dismissed" } }), "Denuncia descartada", reload)} className="btn-ghost btn-sm">Descartar</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Products() {
  const [status, setStatus] = useState("active");
  const [q, setQ] = useState("");
  const { data, error, reload } = useApi<{ products: Product[] }>(`/api/admin/products?status=${status}`);
  const run = useAction();
  const list = (data?.products ?? []).filter((p) => !q || p.title.toLowerCase().includes(q.toLowerCase()) || p.seller.username.includes(q.toLowerCase()));
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.entries(PRODUCT_STATUS_LABELS).map(([id, l]) => (
          <button key={id} onClick={() => setStatus(id)} className={cn("chip", status === id && "chip-active")}>{l}</button>
        ))}
        <input className="input h-9 max-w-60" placeholder="Buscar por título o usuario" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error ? <ErrorBox text={error} /> : !data ? <ListSkeleton /> : (
        <ul className="divide-y divide-ink-100 rounded-2xl border border-ink-100">
          {list.length === 0 && <li className="p-6 text-center text-sm text-ink-500">Sin resultados.</li>}
          {list.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-ink-50"><ProductImage src={p.images[0]} alt="" sizes="56px" /></div>
              <div className="min-w-0 flex-1">
                <Link href={`/producto/${p.id}`} target="_blank" className="line-clamp-1 text-sm font-semibold hover:underline">{p.title}</Link>
                <p className="text-xs text-ink-500">{formatPrice(p.price)} · @{p.seller.username} · {timeAgo(p.createdAt)} {p.featured && <span className="ml-1 rounded-full bg-brand-50 px-2 py-0.5 font-bold text-brand-700">Destacado</span>}</p>
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                {p.status === "active" && (
                  <button onClick={() => run(() => api("/api/admin/products", { method: "PATCH", body: { id: p.id, action: p.featured ? "unfeature" : "feature" } }), p.featured ? "Ya no está destacado" : "Producto destacado", reload)} className="btn-outline btn-sm">
                    {p.featured ? "Quitar destacado" : "Destacar"}
                  </button>
                )}
                {p.status !== "removed" ? (
                  <button
                    onClick={() => {
                      const reason = window.prompt("Motivo de la retirada (se enviará al vendedor)");
                      if (reason !== null) void run(() => api("/api/admin/products", { method: "PATCH", body: { id: p.id, action: "remove", reason } }), "Anuncio retirado", reload);
                    }}
                    className="btn-ghost btn-sm text-sale-500"
                  >
                    Retirar
                  </button>
                ) : (
                  <button onClick={() => run(() => api("/api/admin/products", { method: "PATCH", body: { id: p.id, action: "restore" } }), "Anuncio restaurado (pausado)", reload)} className="btn-outline btn-sm">Restaurar</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function UsersTab() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const { data, error, reload } = useApi<{ users: PublicProfile[] }>(`/api/admin/users${query ? `?q=${encodeURIComponent(query)}` : ""}`);
  const run = useAction();
  return (
    <>
      <form className="mb-4 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); setQuery(q); }}>
        <input className="input h-10" placeholder="Buscar por nombre o usuario" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary btn-sm h-10">Buscar</button>
      </form>
      {error ? <ErrorBox text={error} /> : !data ? <ListSkeleton /> : (
        <ul className="divide-y divide-ink-100 rounded-2xl border border-ink-100">
          {data.users.map((u) => (
            <li key={u.uid} className="flex items-center gap-3 p-3">
              <Avatar name={u.displayName} src={u.photoURL} size={40} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{u.displayName} {u.suspended && <span className="ml-1 rounded-full bg-sale-50 px-2 py-0.5 text-[11px] font-bold text-sale-500">Suspendido</span>}</p>
                <p className="text-xs text-ink-500">@{u.username} · {u.city ?? "—"} · {u.salesCount} ventas</p>
              </div>
              <Stars value={u.ratingAvg} count={u.ratingCount} />
              <button
                onClick={() =>
                  window.confirm(u.suspended ? "¿Reactivar esta cuenta?" : "¿Suspender esta cuenta? Se pausarán sus anuncios y no podrá iniciar sesión.") &&
                  run(() => api("/api/admin/users", { method: "PATCH", body: { uid: u.uid, suspended: !u.suspended } }), u.suspended ? "Cuenta reactivada" : "Cuenta suspendida", reload)
                }
                className={cn("btn-sm", u.suspended ? "btn-outline" : "btn-ghost text-sale-500")}
              >
                {u.suspended ? "Reactivar" : "Suspender"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Categories() {
  const { data, error, reload } = useApi<{ categories: CategoryDef[]; seeded: boolean }>("/api/admin/categories");
  const run = useAction();
  const [editing, setEditing] = useState<(CategoryDef & { subText: string }) | null>(null);
  const blank = { id: "", name: "", icon: "Shapes", description: "", gradient: "from-violet-500 to-indigo-600", subcategories: [], order: (data?.categories.length ?? 0) + 1, active: true, subText: "" };
  const save = () => {
    if (!editing) return;
    const { subText, ...c } = editing;
    void run(() => api("/api/admin/categories", { method: "PUT", body: { ...c, subcategories: subText.split("\n").map((s) => s.trim()).filter(Boolean) } }), "Categoría guardada", () => { setEditing(null); void reload(); });
  };
  return (
    <>
      {data && !data.seeded && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
          <ShieldAlert className="size-5" />
          <p className="flex-1">Se están usando las categorías por defecto. Guárdalas en Firestore para poder editarlas.</p>
          <button
            onClick={() => run(async () => { for (const c of data.categories) await api("/api/admin/categories", { method: "PUT", body: c }); }, "Categorías guardadas", reload)}
            className="btn-primary btn-sm"
          >
            Guardar en Firestore
          </button>
        </div>
      )}
      <div className="mb-4"><button onClick={() => setEditing(blank)} className="btn-brand btn-sm">Nueva categoría</button></div>
      {editing && (
        <div className="mb-6 grid gap-3 rounded-2xl border border-ink-200 p-5 sm:grid-cols-2">
          <div><label className="label">Identificador (URL)</label><input className="input" value={editing.id} onChange={(e) => setEditing({ ...editing, id: e.target.value })} placeholder="musica" /></div>
          <div><label className="label">Nombre</label><input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label">Descripción</label><input className="input" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
          <div><label className="label">Orden</label><input type="number" className="input" value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} /></div>
          <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={editing.active !== false} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="accent-ink-900" /> Visible</label>
          <div className="sm:col-span-2"><label className="label">Subcategorías (una por línea)</label><textarea className="input" rows={5} value={editing.subText} onChange={(e) => setEditing({ ...editing, subText: e.target.value })} /></div>
          <div className="flex gap-2 sm:col-span-2"><button onClick={save} className="btn-primary btn-sm">Guardar</button><button onClick={() => setEditing(null)} className="btn-ghost btn-sm">Cancelar</button></div>
        </div>
      )}
      {error ? <ErrorBox text={error} /> : !data ? <ListSkeleton /> : (
        <ul className="divide-y divide-ink-100 rounded-2xl border border-ink-100">
          {data.categories.map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{c.name} {c.active === false && <span className="text-xs font-normal text-ink-400">(oculta)</span>}</p>
                <p className="line-clamp-1 text-xs text-ink-500">{c.subcategories.join(" · ")}</p>
              </div>
              {data.seeded && (
                <>
                  <button onClick={() => setEditing({ ...c, subText: c.subcategories.join("\n") })} className="btn-outline btn-sm">Editar</button>
                  <button onClick={() => window.confirm(`¿Eliminar “${c.name}”?`) && run(() => api(`/api/admin/categories?id=${c.id}`, { method: "DELETE" }), "Categoría eliminada", reload)} className="btn-ghost btn-sm text-sale-500">Eliminar</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function OrdersTab() {
  const [status, setStatus] = useState("");
  const { data, error, reload } = useApi<{ orders: Order[] }>(`/api/admin/orders${status ? `?status=${status}` : ""}`);
  const run = useAction();
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {["", "pendiente", "confirmado", "enviado", "entregado", "cancelado"].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={cn("chip", status === s && "chip-active")}>{s ? orderStatusLabel(s) : "Todos"}</button>
        ))}
      </div>
      {error ? <ErrorBox text={error} /> : !data ? <ListSkeleton /> : (
        <div className="overflow-x-auto rounded-2xl border border-ink-100">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-ink-50 text-xs text-ink-500"><tr><th className="p-3">Pedido</th><th className="p-3">Comprador</th><th className="p-3">Vendedor</th><th className="p-3">Total</th><th className="p-3">Estado</th><th className="p-3" /></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {data.orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3"><span className="font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</span><br /><span className="text-xs text-ink-400">{formatDateTime(o.createdAt)}</span></td>
                  <td className="p-3">@{o.buyer.username}</td>
                  <td className="p-3">@{o.seller.username}</td>
                  <td className="p-3 font-semibold">{formatPrice(o.total)}</td>
                  <td className="p-3">{orderStatusLabel(o.status)}</td>
                  <td className="p-3 text-right">
                    {!["entregado", "cancelado"].includes(o.status) && (
                      <button onClick={() => window.confirm("¿Cancelar este pedido? Se repondrá el stock.") && run(() => api(`/api/orders/${o.id}`, { method: "PATCH", body: { status: "cancelado" } }), "Pedido cancelado", reload)} className="btn-ghost btn-sm text-sale-500">Cancelar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.orders.length === 0 && <p className="p-6 text-center text-sm text-ink-500">Sin pedidos.</p>}
        </div>
      )}
    </>
  );
}

function Inner() {
  const { me } = useAuth();
  const [tab, setTab] = useState<Tab>("stats");
  if (!me) return <ListSkeleton />;
  if (!me.isAdmin)
    return <EmptyState icon={<ShieldAlert className="size-6" />} title="Acceso restringido" text="Esta sección es solo para administradores." action={<Link href="/" className="btn-primary">Volver al inicio</Link>} />;
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Administración</h1>
      <div className="scrollbar-none my-6 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn("chip", tab === t.id && "chip-active")}>
            <t.icon className="size-4" /> {t.label}
          </button>
        ))}
      </div>
      {tab === "stats" && <Stats />}
      {tab === "reports" && <Reports />}
      {tab === "products" && <Products />}
      {tab === "users" && <UsersTab />}
      {tab === "categories" && <Categories />}
      {tab === "orders" && <OrdersTab />}
    </>
  );
}

export function AdminPanel() {
  return (
    <div className="container-page py-8">
      <RequireAuth>
        <Inner />
      </RequireAuth>
    </div>
  );
}
