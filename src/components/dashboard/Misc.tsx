"use client";

import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { Heart, LogOut, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductGrid } from "@/components/product/ProductCard";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar, EmptyState, Spinner, Stars } from "@/components/ui/primitives";
import { authErrorMessage } from "@/lib/firebase/auth-errors";
import { cn, timeAgo } from "@/lib/format";
import type { Product, Review } from "@/lib/types";
import { PageTitle } from "./DashboardNav";
import { ErrorBox, ListSkeleton } from "./States";
import { useApi } from "./useApi";

export function FavoritesPage() {
  const { data, error, loading, reload } = useApi<{ products: Product[] }>("/api/favorites");
  const { ids } = useFavorites();
  useEffect(() => {
    // Keep in sync when a heart is toggled from this page.
    if (data && data.products.some((p) => !ids.has(p.id))) void reload();
  }, [ids, data, reload]);
  return (
    <>
      <PageTitle title="Favoritos" subtitle="Los productos que has guardado." />
      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorBox text={error} onRetry={reload} />
      ) : !data?.products.length ? (
        <EmptyState icon={<Heart className="size-6" />} title="Todavía no tienes favoritos" text="Pulsa el corazón en cualquier producto para guardarlo aquí." action={<Link href="/explorar" className="btn-primary">Explorar productos</Link>} />
      ) : (
        <ProductGrid products={data.products} />
      )}
    </>
  );
}

function ReviewItem({ r, mode }: { r: Review; mode: "received" | "given" }) {
  const who = mode === "received" ? r.buyer : r.seller;
  return (
    <li className="rounded-2xl border border-ink-100 p-4">
      <div className="flex items-center gap-3">
        <Avatar name={who.displayName} src={mode === "received" ? r.buyer.photoURL : null} size={36} />
        <div className="flex-1">
          <Link href={`/vendedor/${who.username}`} className="text-sm font-semibold hover:underline">{who.displayName}</Link>
          <div><Stars value={r.rating} showValue={false} /></div>
        </div>
        <span className="text-xs text-ink-400">{timeAgo(r.createdAt)}</span>
      </div>
      <p className="mt-2 text-sm text-ink-700">{r.comment}</p>
    </li>
  );
}

export function ReviewsPage() {
  const { me } = useAuth();
  const { data, error, loading, reload } = useApi<{ received: Review[]; given: Review[] }>("/api/reviews");
  const [tab, setTab] = useState<"received" | "given">("received");
  const list = data?.[tab] ?? [];
  return (
    <>
      <PageTitle title="Valoraciones" action={me && <Stars value={me.profile.ratingAvg} count={me.profile.ratingCount} size="md" />} />
      <div className="mb-5 flex gap-2">
        <button onClick={() => setTab("received")} className={cn("chip", tab === "received" && "chip-active")}>Recibidas</button>
        <button onClick={() => setTab("given")} className={cn("chip", tab === "given" && "chip-active")}>Dadas</button>
      </div>
      {loading && !data ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorBox text={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState icon={<Star className="size-6" />} title={tab === "received" ? "Sin valoraciones todavía" : "No has valorado a nadie"} text={tab === "received" ? "Cuando un comprador reciba tu pedido podrá valorarte." : "Podrás valorar a los vendedores cuando recibas tus pedidos."} />
      ) : (
        <ul className="space-y-3">{list.map((r) => <ReviewItem key={r.id} r={r} mode={tab} />)}</ul>
      )}
    </>
  );
}

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  const hasPassword = user.providerData.some((p) => p.providerId === "password");
  const providers = user.providerData.map((p) => (p.providerId === "google.com" ? "Google" : "Correo y contraseña")).join(", ");

  return (
    <>
      <PageTitle title="Configuración" subtitle="Preferencias de la cuenta y seguridad." />
      <div className="space-y-6">
        <section className="rounded-3xl border border-ink-100 p-5 sm:p-7">
          <h2 className="flex items-center gap-2 font-bold"><ShieldCheck className="size-5 text-brand-600" /> Cuenta</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-ink-500">Correo electrónico</dt><dd className="font-semibold">{user.email}</dd></div>
            <div><dt className="text-ink-500">Estado del correo</dt><dd className={cn("font-semibold", user.emailVerified ? "text-eco-600" : "text-amber-700")}>{user.emailVerified ? "Verificado" : "Sin verificar"}</dd></div>
            <div><dt className="text-ink-500">Método de acceso</dt><dd className="font-semibold">{providers}</dd></div>
          </dl>
        </section>
        {hasPassword && (
          <form
            className="rounded-3xl border border-ink-100 p-5 sm:p-7"
            onSubmit={async (e) => {
              e.preventDefault();
              if (next.length < 8) return toast("La nueva contraseña debe tener al menos 8 caracteres.", "error");
              setBusy(true);
              try {
                await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, current));
                await updatePassword(user, next);
                setCurrent("");
                setNext("");
                toast("Contraseña actualizada");
              } catch (err) {
                toast(authErrorMessage(err), "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            <h2 className="font-bold">Cambiar contraseña</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cur" className="label">Contraseña actual</label>
                <input id="cur" type="password" className="input" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
              </div>
              <div>
                <label htmlFor="new" className="label">Nueva contraseña</label>
                <input id="new" type="password" className="input" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" required minLength={8} />
              </div>
            </div>
            <button disabled={busy} className="btn-primary mt-5">{busy && <Spinner className="size-4" />} Actualizar contraseña</button>
          </form>
        )}
        <section className="rounded-3xl border border-ink-100 p-5 sm:p-7">
          <h2 className="font-bold">Sesión</h2>
          <button
            onClick={async () => {
              await signOut();
              router.push("/");
            }}
            className="btn-outline mt-4"
          >
            <LogOut className="size-4" /> Cerrar sesión
          </button>
        </section>
      </div>
    </>
  );
}
