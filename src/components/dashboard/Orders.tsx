"use client";

import { ChevronDown, PackageOpen, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/providers/ToastProvider";
import { EmptyState, ProductImage, Spinner } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import { ORDER_STATUSES, PAYMENT_STATUS_LABELS, orderStatusLabel, type OrderStatus } from "@/lib/constants";
import { cn, formatDateTime, formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";
import { PageTitle } from "./DashboardNav";
import { ErrorBox, ListSkeleton } from "./States";
import { useApi } from "./useApi";

const STATUS_STYLE: Record<string, string> = {
  pendiente: "bg-amber-50 text-amber-700",
  confirmado: "bg-sky-50 text-sky-700",
  preparando_envio: "bg-violet-50 text-violet-700",
  enviado: "bg-indigo-50 text-indigo-700",
  entregado: "bg-eco-50 text-eco-600",
  cancelado: "bg-ink-100 text-ink-500",
};

type Action = { to: OrderStatus; label: string; primary?: boolean; confirm?: string };

function actionsFor(o: Order, role: "buyer" | "seller"): Action[] {
  const ship = o.fulfillment === "envio";
  const a: Action[] = [];
  if (role === "seller") {
    if (o.status === "pendiente") a.push({ to: "confirmado", label: "Confirmar pedido", primary: true });
    if (ship && o.status === "confirmado") a.push({ to: "preparando_envio", label: "Preparando envío", primary: true });
    if (ship && (o.status === "confirmado" || o.status === "preparando_envio")) a.push({ to: "enviado", label: "Marcar como enviado", primary: o.status === "preparando_envio" });
  } else {
    if (ship && o.status === "enviado") a.push({ to: "entregado", label: "He recibido el pedido", primary: true, confirm: "¿Confirmas que has recibido el pedido en buen estado?" });
    if (!ship && o.status === "confirmado") a.push({ to: "entregado", label: "Ya lo he recogido", primary: true, confirm: "¿Confirmas que has recogido el pedido?" });
  }
  if (o.status === "pendiente" || o.status === "confirmado") a.push({ to: "cancelado", label: "Cancelar pedido", confirm: "¿Seguro que quieres cancelar este pedido?" });
  return a;
}

function Timeline({ o }: { o: Order }) {
  const flow = ORDER_STATUSES.filter((s) => s.id !== "cancelado" && (o.fulfillment === "envio" || (s.id !== "preparando_envio" && s.id !== "enviado")));
  const idx = flow.findIndex((s) => s.id === o.status);
  if (o.status === "cancelado") return <p className="text-sm font-semibold text-ink-500">Pedido cancelado</p>;
  return (
    <ol className="flex items-center gap-1">
      {flow.map((s, i) => (
        <li key={s.id} className="flex flex-1 flex-col gap-1.5">
          <span className={cn("h-1.5 rounded-full", i <= idx ? "bg-brand-600" : "bg-ink-100")} />
          <span className={cn("hidden text-[11px] font-semibold sm:block", i <= idx ? "text-ink-900" : "text-ink-400")}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function ReviewForm({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-4 rounded-2xl bg-ink-50 p-4">
      <p className="text-sm font-bold">Valora al vendedor</p>
      <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Puntuación">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" onClick={() => setRating(i)} role="radio" aria-checked={rating === i} aria-label={`${i} estrellas`}>
            <Star className={cn("size-7", i <= rating ? "fill-amber-400 text-amber-400" : "text-ink-300")} />
          </button>
        ))}
      </div>
      <textarea className="input mt-3 bg-white" rows={2} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="¿Qué tal ha ido la compra?" />
      <button
        disabled={busy || !rating}
        onClick={async () => {
          setBusy(true);
          try {
            await api("/api/reviews", { method: "POST", body: { orderId, rating, comment } });
            toast("¡Gracias por tu valoración!");
            onDone();
          } catch (e) {
            toast(errorMessage(e), "error");
          } finally {
            setBusy(false);
          }
        }}
        className="btn-primary btn-sm mt-3"
      >
        {busy && <Spinner className="size-4" />} Enviar valoración
      </button>
    </div>
  );
}

function OrderCard({ o, role, onChange }: { o: Order; role: "buyer" | "seller"; onChange: () => void }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const other = role === "buyer" ? o.seller : o.buyer;

  const run = async (a: Action) => {
    if (a.confirm && !window.confirm(a.confirm)) return;
    setBusy(a.to);
    try {
      await api(`/api/orders/${o.id}`, { method: "PATCH", body: { status: a.to } });
      toast(`Pedido: ${orderStatusLabel(a.to).toLowerCase()}`);
      onChange();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <li className="rounded-2xl border border-ink-100 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-ink-500">
          Pedido <span className="font-mono font-semibold text-ink-700">#{o.id.slice(0, 8).toUpperCase()}</span> · {formatDateTime(o.createdAt)}
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", STATUS_STYLE[o.status])}>{orderStatusLabel(o.status)}</span>
      </div>
      <div className="mt-4 flex gap-3">
        <div className="flex -space-x-4">
          {o.items.slice(0, 3).map((i) => (
            <div key={i.productId} className="relative size-16 overflow-hidden rounded-xl border-2 border-white bg-ink-50">
              <ProductImage src={i.image} alt={i.title} sizes="64px" />
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-sm font-semibold">{o.items[0]?.title}{o.items.length > 1 && ` y ${o.items.length - 1} más`}</p>
          <p className="text-xs text-ink-500">
            {role === "buyer" ? "Vendedor" : "Comprador"}:{" "}
            <Link href={`/vendedor/${other.username}`} className="font-semibold text-ink-700 hover:underline">{other.displayName}</Link>
          </p>
          <p className="mt-1 text-sm font-extrabold">{formatPrice(o.total)}</p>
        </div>
      </div>
      <div className="mt-4"><Timeline o={o} /></div>

      <button onClick={() => setOpen((x) => !x)} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink-500">
        Detalles <ChevronDown className={cn("size-3.5 transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-3 space-y-2 rounded-xl bg-ink-50 p-4 text-sm">
          {o.items.map((i) => (
            <div key={i.productId} className="flex justify-between gap-3"><span>{i.quantity} × {i.title}</span><span className="font-semibold">{formatPrice(i.price * i.quantity)}</span></div>
          ))}
          <div className="flex justify-between border-t border-ink-200 pt-2 text-ink-500"><span>Envío</span><span>{o.shippingCost ? formatPrice(o.shippingCost) : "—"}</span></div>
          <div className="flex justify-between font-bold"><span>Total</span><span>{formatPrice(o.total)}</span></div>
          <p className="pt-2 text-ink-600"><strong>Entrega:</strong> {o.fulfillment === "envio" ? "Envío" : "Entrega en persona"}{o.shippingAddress && ` — ${o.shippingAddress}`}</p>
          <p className="text-ink-600"><strong>Pago:</strong> {PAYMENT_STATUS_LABELS[o.paymentStatus]}</p>
          {o.note && <p className="text-ink-600"><strong>Nota:</strong> {o.note}</p>}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {actionsFor(o, role).map((a) => (
          <button key={a.to} disabled={Boolean(busy)} onClick={() => run(a)} className={cn(a.primary ? "btn-primary btn-sm" : a.to === "cancelado" ? "btn-ghost btn-sm text-sale-500" : "btn-outline btn-sm")}>
            {busy === a.to && <Spinner className="size-4" />} {a.label}
          </button>
        ))}
      </div>
      {role === "buyer" && o.status === "entregado" && !o.reviewed && <ReviewForm orderId={o.id} onDone={onChange} />}
      {role === "buyer" && o.reviewed && <p className="mt-3 text-xs font-semibold text-eco-600">✓ Ya has valorado esta compra</p>}
    </li>
  );
}

export function OrdersList({ role }: { role: "buyer" | "seller" }) {
  const { data, error, loading, reload } = useApi<{ orders: Order[] }>(`/api/orders?role=${role}`);
  const [filter, setFilter] = useState<"all" | "open" | "done">("all");
  const open = (o: Order) => !["entregado", "cancelado"].includes(o.status);
  const list = (data?.orders ?? []).filter((o) => filter === "all" || (filter === "open" ? open(o) : !open(o)));
  return (
    <>
      <PageTitle
        title={role === "buyer" ? "Mis compras" : "Mis ventas"}
        subtitle={role === "buyer" ? "Sigue el estado de tus pedidos." : "Confirma y gestiona los pedidos que recibes."}
      />
      <div className="mb-5 flex gap-2">
        {[
          { id: "all", label: "Todos" },
          { id: "open", label: "En curso" },
          { id: "done", label: "Finalizados" },
        ].map((t) => (
          <button key={t.id} onClick={() => setFilter(t.id as typeof filter)} className={cn("chip", filter === t.id && "chip-active")}>{t.label}</button>
        ))}
      </div>
      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorBox text={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<PackageOpen className="size-6" />}
          title={role === "buyer" ? "Aún no has comprado nada" : "Aún no tienes ventas"}
          text={role === "buyer" ? "Explora el marketplace y encuentra tu material." : "Publica productos para empezar a vender."}
          action={<Link href={role === "buyer" ? "/explorar" : "/vender"} className="btn-primary">{role === "buyer" ? "Explorar productos" : "Vender un producto"}</Link>}
        />
      ) : (
        <ul className="space-y-4">
          {list.map((o) => <OrderCard key={o.id} o={o} role={role} onChange={reload} />)}
        </ul>
      )}
    </>
  );
}
