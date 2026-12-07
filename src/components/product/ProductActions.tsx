"use client";

import { Flag, MessageCircle, Minus, Pencil, Plus, ShoppingBag, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Spinner } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import { REPORT_REASONS } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { FavoriteButton } from "./ProductCard";

export function ProductActions({ product: p }: { product: Product }) {
  const { user } = useAuth();
  const cart = useCart();
  const toast = useToast();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [contacting, setContacting] = useState(false);
  const isOwner = user?.uid === p.sellerId;
  const available = p.status === "active" && p.quantity > 0;

  useEffect(() => {
    // Count a view once per browser session.
    const key = `viewed:${p.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    void fetch(`/api/products/${p.id}/view`, { method: "POST" }).catch(() => {});
  }, [p.id]);

  const contact = async () => {
    if (!user) return router.push(`/acceso?next=/producto/${p.id}`);
    setContacting(true);
    try {
      const r = await api<{ id: string }>("/api/conversations", { method: "POST", body: { productId: p.id } });
      router.push(`/cuenta/mensajes?c=${r.id}`);
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setContacting(false);
    }
  };

  if (isOwner)
    return (
      <div className="rounded-2xl bg-brand-50 p-4 text-sm text-brand-800">
        <p className="font-semibold">Este es tu producto.</p>
        <Link href={`/cuenta/productos/${p.id}/editar`} className="btn-primary mt-3"><Pencil className="size-4" /> Editar anuncio</Link>
      </div>
    );

  return (
    <div className="space-y-3">
      {available && p.quantity > 1 && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Cantidad</span>
          <div className="flex items-center rounded-full border border-ink-200">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-9 place-items-center" aria-label="Menos"><Minus className="size-4" /></button>
            <span className="w-8 text-center text-sm font-bold">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(p.quantity, q + 1))} className="grid size-9 place-items-center" aria-label="Más"><Plus className="size-4" /></button>
          </div>
          <span className="text-xs text-ink-500">{p.quantity} disponibles</span>
        </div>
      )}
      {available ? (
        <div className="flex gap-2">
          <button
            onClick={() => {
              cart.add(p, qty);
              toast("Añadido al carrito");
            }}
            className="btn-primary h-12 flex-1"
          >
            <ShoppingBag className="size-4" /> Añadir al carrito
          </button>
          <FavoriteButton productId={p.id} size="lg" className="size-12" />
        </div>
      ) : (
        <p className="rounded-2xl bg-ink-100 p-4 text-center text-sm font-semibold text-ink-600">
          {p.status === "sold" ? "Este producto ya se ha vendido." : "Este producto no está disponible ahora mismo."}
        </p>
      )}
      {available && (
        <button
          onClick={() => {
            cart.add(p, qty);
            router.push("/checkout");
          }}
          className="btn-brand h-12 w-full"
        >
          <Zap className="size-4" /> Comprar ahora
        </button>
      )}
      <button onClick={contact} disabled={contacting} className="btn-outline h-12 w-full">
        {contacting ? <Spinner className="size-4" /> : <MessageCircle className="size-4" />} Contactar con el vendedor
      </button>
    </div>
  );
}

export function ReportButton({ targetType, targetId }: { targetType: "product" | "user"; targetId: string }) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    setSending(true);
    try {
      await api("/api/reports", { method: "POST", body: { targetType, targetId, reason, details } });
      toast("Gracias. Nuestro equipo revisará la denuncia.");
      setOpen(false);
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => (user ? setOpen(true) : router.push("/acceso"))}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-500 hover:text-sale-500"
      >
        <Flag className="size-3.5" /> Denunciar {targetType === "product" ? "anuncio" : "usuario"}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink-950/50 p-4" role="dialog" aria-modal="true" aria-label="Denunciar">
          <div className="w-full max-w-md rounded-3xl bg-white p-6">
            <h2 className="text-lg font-bold">Denunciar {targetType === "product" ? "anuncio" : "usuario"}</h2>
            <p className="mt-1 text-sm text-ink-500">Cuéntanos qué ocurre. La denuncia es anónima para el vendedor.</p>
            <div className="mt-4 space-y-2">
              {REPORT_REASONS.map((r) => (
                <label key={r.id} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-ink-100 px-3 py-2.5 text-sm has-[:checked]:border-ink-900">
                  <input type="radio" name="reason" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} className="accent-ink-900" />
                  {r.label}
                </label>
              ))}
            </div>
            <textarea className="input mt-3" rows={3} placeholder="Detalles (opcional)" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={1000} />
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="btn-ghost">Cancelar</button>
              <button onClick={submit} disabled={!reason || sending} className="btn-primary">{sending && <Spinner className="size-4" />} Enviar denuncia</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
