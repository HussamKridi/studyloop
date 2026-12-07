"use client";

import { Info, Minus, Plus, ShoppingBag, Store, Trash2, Truck, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { RequireAuth, VerifyEmailBanner } from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart, type CartItem } from "@/components/providers/CartProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { EmptyState, ProductImage, Spinner } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import { conditionLabel } from "@/lib/constants";
import { cn, formatPrice } from "@/lib/format";

type Group = { seller: CartItem["seller"]; items: CartItem[] };

function groupBySeller(items: CartItem[]): Group[] {
  const m = new Map<string, Group>();
  for (const i of items) {
    const g = m.get(i.seller.uid) ?? { seller: i.seller, items: [] };
    g.items.push(i);
    m.set(i.seller.uid, g);
  }
  return [...m.values()];
}

/** Which fulfilment methods every item of a seller group supports. */
function supported(g: Group): ("envio" | "en_persona")[] {
  const ok = (m: "envio" | "en_persona") => g.items.every((i) => i.delivery === "ambas" || i.delivery === m);
  return (["envio", "en_persona"] as const).filter(ok);
}

function QtyControl({ item }: { item: CartItem }) {
  const { setQuantity } = useCart();
  return (
    <div className="flex items-center rounded-full border border-ink-200">
      <button onClick={() => setQuantity(item.productId, item.quantity - 1)} disabled={item.quantity <= 1} className="grid size-8 place-items-center disabled:opacity-30" aria-label="Menos">
        <Minus className="size-3.5" />
      </button>
      <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
      <button onClick={() => setQuantity(item.productId, item.quantity + 1)} disabled={item.quantity >= item.maxQuantity} className="grid size-8 place-items-center disabled:opacity-30" aria-label="Más">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CartPage() {
  const { items, remove, subtotal, count } = useCart();
  const groups = useMemo(() => groupBySeller(items), [items]);
  const savings = items.reduce((n, i) => n + (i.originalPrice && i.originalPrice > i.price ? (i.originalPrice - i.price) * i.quantity : 0), 0);

  if (!items.length)
    return (
      <div className="container-page max-w-2xl py-16">
        <EmptyState icon={<ShoppingBag className="size-6" />} title="Tu carrito está vacío" text="Explora el marketplace y añade lo que necesites para estudiar." action={<Link href="/explorar" className="btn-primary">Explorar productos</Link>} />
      </div>
    );

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Carrito <span className="text-ink-400">({count})</span></h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.seller.uid} className="rounded-3xl border border-ink-100">
              <header className="flex items-center gap-2 border-b border-ink-100 px-5 py-3 text-sm">
                <Store className="size-4 text-ink-400" /> Vendido por <Link href={`/vendedor/${g.seller.username}`} className="font-bold hover:underline">{g.seller.displayName}</Link>
              </header>
              <ul className="divide-y divide-ink-100">
                {g.items.map((i) => (
                  <li key={i.productId} className="flex gap-4 p-4 sm:p-5">
                    <Link href={`/producto/${i.productId}`} className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-ink-50 sm:size-28">
                      <ProductImage src={i.image} alt={i.title} sizes="112px" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex justify-between gap-3">
                        <Link href={`/producto/${i.productId}`} className="line-clamp-2 text-sm font-semibold hover:underline">{i.title}</Link>
                        <button onClick={() => remove(i.productId)} className="grid size-8 shrink-0 place-items-center rounded-full text-ink-400 hover:bg-ink-100 hover:text-sale-500" aria-label="Eliminar del carrito">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-ink-500">{conditionLabel(i.condition)}</p>
                      <div className="mt-auto flex items-end justify-between pt-3">
                        <QtyControl item={i} />
                        <div className="text-right">
                          <p className="font-extrabold">{formatPrice(i.price * i.quantity)}</p>
                          {i.originalPrice && i.originalPrice > i.price && <p className="text-xs text-ink-400 line-through">{formatPrice(i.originalPrice * i.quantity)}</p>}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-3xl bg-ink-50 p-6">
            <h2 className="text-lg font-bold">Resumen</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">Productos ({count})</dt><dd className="font-semibold">{formatPrice(subtotal)}</dd></div>
              {savings > 0 && <div className="flex justify-between text-sale-500"><dt>Ahorras</dt><dd className="font-semibold">-{formatPrice(savings)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink-500">Envío</dt><dd className="text-ink-500">Se calcula al tramitar</dd></div>
            </dl>
            <div className="mt-4 flex justify-between border-t border-ink-200 pt-4 text-lg font-extrabold"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <Link href="/checkout" className="btn-brand mt-6 h-12 w-full">Tramitar pedido</Link>
            <p className="mt-4 flex gap-2 text-xs text-ink-500"><Info className="size-4 shrink-0" /> Los precios y la disponibilidad se comprueban de nuevo al confirmar.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CheckoutInner() {
  const { items, removeMany } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const groups = useMemo(() => groupBySeller(items.filter((i) => i.seller.uid !== user?.uid)), [items, user]);
  const own = items.filter((i) => i.seller.uid === user?.uid);
  const [fulfillment, setFulfillment] = useState<Record<string, "envio" | "en_persona">>({});
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const methodFor = (g: Group) => fulfillment[g.seller.uid] ?? supported(g)[0];
  const shippingFor = (g: Group) => (methodFor(g) === "envio" ? Math.max(0, ...g.items.map((i) => i.shippingCost)) : 0);
  const subtotal = groups.reduce((n, g) => n + g.items.reduce((m, i) => m + i.price * i.quantity, 0), 0);
  const shipping = groups.reduce((n, g) => n + shippingFor(g), 0);
  const needsAddress = groups.some((g) => methodFor(g) === "envio");
  const conflicts = groups.filter((g) => supported(g).length === 0);

  if (!groups.length)
    return (
      <EmptyState
        icon={<ShoppingBag className="size-6" />}
        title="No hay nada que tramitar"
        text={own.length ? "No puedes comprar tus propios productos." : "Tu carrito está vacío."}
        action={<Link href="/explorar" className="btn-primary">Explorar productos</Link>}
      />
    );

  const submit = async () => {
    setError(null);
    if (conflicts.length) return setError("Algunos productos de un mismo vendedor no comparten forma de entrega. Pídelos por separado.");
    if (needsAddress && address.trim().length < 10) return setError("Indica una dirección de envío completa.");
    setBusy(true);
    try {
      const r = await api<{ orderIds: string[] }>("/api/orders", {
        method: "POST",
        body: {
          items: groups.flatMap((g) => g.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))),
          fulfillment: Object.fromEntries(groups.map((g) => [g.seller.uid, methodFor(g)])),
          shippingAddress: needsAddress ? address.trim() : null,
          note: note.trim() || null,
        },
      });
      removeMany(groups.flatMap((g) => g.items.map((i) => i.productId)));
      toast(r.orderIds.length > 1 ? `${r.orderIds.length} pedidos creados` : "Pedido creado");
      router.push("/cuenta/compras");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <VerifyEmailBanner />
        {groups.map((g) => {
          const opts = supported(g);
          return (
            <section key={g.seller.uid} className="rounded-3xl border border-ink-100 p-5">
              <p className="text-sm">Pedido a <strong>{g.seller.displayName}</strong> · {g.items.length} {g.items.length === 1 ? "producto" : "productos"}</p>
              <ul className="mt-3 space-y-1 text-sm text-ink-600">
                {g.items.map((i) => <li key={i.productId} className="flex justify-between gap-3"><span className="line-clamp-1">{i.quantity} × {i.title}</span><span>{formatPrice(i.price * i.quantity)}</span></li>)}
              </ul>
              <p className="label mt-4">Entrega</p>
              {opts.length === 0 ? (
                <p className="text-sm text-sale-500">Estos productos no comparten forma de entrega.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {opts.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setFulfillment((f) => ({ ...f, [g.seller.uid]: m }))}
                      className={cn("flex items-center gap-3 rounded-2xl border-2 p-3 text-left text-sm", methodFor(g) === m ? "border-ink-900 bg-ink-50" : "border-ink-100")}
                    >
                      {m === "envio" ? <Truck className="size-5 text-brand-600" /> : <Users className="size-5 text-brand-600" />}
                      <span>
                        <span className="block font-bold">{m === "envio" ? "Envío" : "Entrega en persona"}</span>
                        <span className="text-xs text-ink-500">{m === "envio" ? (Math.max(0, ...g.items.map((i) => i.shippingCost)) ? formatPrice(Math.max(...g.items.map((i) => i.shippingCost))) : "Gratis") : "Quedáis en un punto acordado"}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {needsAddress && (
          <section className="rounded-3xl border border-ink-100 p-5">
            <label htmlFor="addr" className="label">Dirección de envío</label>
            <textarea id="addr" className="input" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Nombre, calle y número, código postal, ciudad" autoComplete="street-address" maxLength={300} />
            <p className="mt-1.5 text-xs text-ink-500">Solo la verá el vendedor de los pedidos con envío.</p>
          </section>
        )}
        <section className="rounded-3xl border border-ink-100 p-5">
          <label htmlFor="note" className="label">Nota para el vendedor (opcional)</label>
          <textarea id="note" className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Ej.: puedo recogerlo por las tardes en la facultad" />
        </section>
      </div>
      <aside className="lg:sticky lg:top-36 lg:self-start">
        <div className="rounded-3xl bg-ink-50 p-6">
          <h2 className="text-lg font-bold">Resumen del pedido</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">Productos</dt><dd className="font-semibold">{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-500">Envío</dt><dd className="font-semibold">{shipping ? formatPrice(shipping) : "Gratis"}</dd></div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-ink-200 pt-4 text-lg font-extrabold"><span>Total</span><span>{formatPrice(subtotal + shipping)}</span></div>
          <div className="mt-5 rounded-2xl bg-white p-4 text-xs leading-relaxed text-ink-600">
            <p className="font-bold text-ink-900">¿Cómo se paga?</p>
            Por ahora StudyLoop no cobra ningún importe. Al confirmar, el vendedor recibe tu pedido y acordáis el pago directamente: en mano al recoger o junto al envío. Los pagos integrados llegarán próximamente.
          </div>
          {error && <p className="mt-4 rounded-xl bg-sale-50 px-3 py-2 text-sm text-sale-500" role="alert">{error}</p>}
          <button onClick={submit} disabled={busy || !user?.emailVerified} className="btn-brand mt-5 h-12 w-full">
            {busy && <Spinner className="size-4" />} Confirmar pedido
          </button>
          {!user?.emailVerified && <p className="mt-2 text-center text-xs text-ink-500">Verifica tu correo para confirmar el pedido.</p>}
        </div>
      </aside>
    </div>
  );
}

export function CheckoutPage() {
  return (
    <div className="container-page py-8">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">Tramitar pedido</h1>
      <RequireAuth>
        <CheckoutInner />
      </RequireAuth>
    </div>
  );
}
