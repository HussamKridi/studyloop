"use client";

import { Camera, Package, ShoppingBag, Star, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { VerifyEmailBanner } from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar, Spinner, Stars } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { uploadImage } from "@/lib/upload";
import { PageTitle } from "./DashboardNav";

export function AccountOverview() {
  const { me, refresh } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ displayName: "", username: "", university: "", city: "", bio: "" });
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!me) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prefill once profile loads
    setForm({
      displayName: me.profile.displayName ?? "",
      username: me.profile.username ?? "",
      university: me.profile.university ?? "",
      city: me.profile.city ?? "",
      bio: me.profile.bio ?? "",
    });
  }, [me]);

  if (!me) return <div className="skeleton h-80" />;
  const p = me.profile;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/me", { method: "PATCH", body: { ...form, ...(photo !== undefined ? { photoURL: photo } : {}) } });
      await refresh();
      setPhoto(undefined);
      toast("Perfil actualizado");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle title={`Hola, ${p.displayName.split(" ")[0]}`} subtitle={`Miembro desde ${formatDate(p.createdAt)}`} />
      <VerifyEmailBanner />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { href: "/cuenta/productos", label: "Mis productos", icon: Package },
          { href: "/cuenta/compras", label: "Mis compras", icon: ShoppingBag },
          { href: "/cuenta/ventas", label: `${p.salesCount} ventas`, icon: Store },
          { href: "/cuenta/valoraciones", label: `${p.ratingCount} valoraciones`, icon: Star },
        ].map((x) => (
          <Link key={x.href} href={x.href} className="rounded-2xl border border-ink-100 p-4 transition hover:border-ink-900">
            <x.icon className="size-5 text-brand-600" />
            <p className="mt-3 text-sm font-bold">{x.label}</p>
          </Link>
        ))}
      </div>

      <form onSubmit={save} className="mt-8 rounded-3xl border border-ink-100 p-5 sm:p-7">
        <h2 className="text-lg font-bold">Información del perfil</h2>
        <p className="text-sm text-ink-500">Estos datos son públicos. Tu correo ({me.email}) nunca se muestra.</p>
        <div className="mt-6 flex items-center gap-4">
          <Avatar name={form.displayName || "?"} src={photo === undefined ? p.photoURL : photo} size={72} />
          <label className="btn-outline btn-sm cursor-pointer">
            {uploading ? <Spinner className="size-4" /> : <Camera className="size-4" />} Cambiar foto
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploading(true);
                try {
                  setPhoto(await uploadImage("avatars", file));
                } catch (err) {
                  toast(errorMessage(err), "error");
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          <div className="ml-auto hidden sm:block"><Stars value={p.ratingAvg} count={p.ratingCount} size="md" /></div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dn" className="label">Nombre completo</label>
            <input id="dn" className="input" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required />
          </div>
          <div>
            <label htmlFor="un" className="label">Nombre de usuario</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-400">@</span>
              <input id="un" className="input pl-8" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} required />
            </div>
          </div>
          <div>
            <label htmlFor="uni" className="label">Universidad o centro (opcional)</label>
            <input id="uni" className="input" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} />
          </div>
          <div>
            <label htmlFor="city" className="label">Ciudad</label>
            <input id="city" className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="bio" className="label">Biografía</label>
            <textarea id="bio" className="input" rows={3} maxLength={400} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Qué estudias, qué sueles vender…" />
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button disabled={saving || uploading} className="btn-primary">{saving && <Spinner className="size-4" />} Guardar cambios</button>
        </div>
      </form>
    </>
  );
}
