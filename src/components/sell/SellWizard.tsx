"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ImagePlus, MapPin, ShieldAlert, Star, Trash2, Truck, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { CategoryIcon, Spinner } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import {
  CONDITIONS,
  DELIVERY_OPTIONS,
  EDUCATION_LEVELS,
  MAX_IMAGES,
  conditionLabel,
  type CategoryDef,
} from "@/lib/constants";
import { cn, discountPct, formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { uploadImage } from "@/lib/upload";

type Form = {
  categoryId: string;
  subcategory: string;
  images: string[];
  title: string;
  description: string;
  brand: string;
  condition: string;
  price: string;
  originalPrice: string;
  quantity: string;
  city: string;
  university: string;
  educationLevel: string;
  delivery: string;
  shippingCost: string;
};

const STEPS = ["Categoría", "Fotos", "Detalles", "Entrega", "Revisar"];

const num = (s: string) => (s.trim() ? Number(s.replace(",", ".")) : NaN);

function stepError(step: number, f: Form): string | null {
  if (step === 0 && !f.categoryId) return "Elige una categoría.";
  if (step === 1 && f.images.length === 0) return "Añade al menos una foto.";
  if (step === 2) {
    if (f.title.trim().length < 5) return "El título debe tener al menos 5 caracteres.";
    if (f.description.trim().length < 20) return "Describe el producto con al menos 20 caracteres.";
    if (!f.condition) return "Elige el estado del producto.";
    const p = num(f.price);
    if (!(p >= 0.5)) return "Indica un precio de al menos 0,50 €.";
    if (f.originalPrice && !(num(f.originalPrice) > p)) return "El precio original debe ser mayor que el precio de venta.";
    if (!(Number(f.quantity) >= 1)) return "La cantidad mínima es 1.";
    if (f.city.trim().length < 2) return "Indica tu ciudad.";
  }
  if (step === 3 && !f.delivery) return "Elige cómo entregarás el producto.";
  return null;
}

export function SellWizard({ categories, initial }: { categories: CategoryDef[]; initial?: Product }) {
  const { me, user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const editing = Boolean(initial);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<{ id: string; pct: number }[]>([]);
  const [legal, setLegal] = useState(editing);
  const [publishing, setPublishing] = useState(false);
  const [f, setF] = useState<Form>(() => ({
    categoryId: initial?.categoryId ?? "",
    subcategory: initial?.subcategory ?? "",
    images: initial?.images ?? [],
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    brand: initial?.brand ?? "",
    condition: initial?.condition ?? "",
    price: initial ? String(initial.price) : "",
    originalPrice: initial?.originalPrice ? String(initial.originalPrice) : "",
    quantity: String(initial?.quantity ?? 1),
    city: initial?.city ?? me?.profile.city ?? "",
    university: initial?.university ?? me?.profile.university ?? "",
    educationLevel: initial?.educationLevel ?? "",
    delivery: initial?.delivery ?? "",
    shippingCost: initial ? String(initial.shippingCost) : "",
  }));
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const cat = categories.find((c) => c.id === f.categoryId);

  const go = (to: number) => {
    if (to > step) {
      const e = stepError(step, f);
      if (e) return setError(e);
    }
    setError(null);
    setDir(to > step ? 1 : -1);
    setStep(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX_IMAGES - f.images.length - uploads.length;
    const list = [...files].slice(0, room);
    if (files.length > room) toast(`Puedes subir hasta ${MAX_IMAGES} fotos`, "info");
    await Promise.all(
      list.map(async (file) => {
        const id = crypto.randomUUID();
        setUploads((u) => [...u, { id, pct: 0 }]);
        try {
          const url = await uploadImage("products", file, (pct) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, pct } : x))));
          setF((x) => ({ ...x, images: [...x.images, url] }));
        } catch (e) {
          toast(errorMessage(e), "error");
        } finally {
          setUploads((u) => u.filter((x) => x.id !== id));
        }
      }),
    );
  };

  const publish = async () => {
    if (!legal) return setError("Confirma que el producto cumple las normas.");
    setPublishing(true);
    setError(null);
    const body = {
      categoryId: f.categoryId,
      subcategory: f.subcategory || null,
      images: f.images,
      title: f.title,
      description: f.description,
      brand: f.brand || null,
      condition: f.condition,
      price: num(f.price),
      originalPrice: f.originalPrice ? num(f.originalPrice) : null,
      quantity: Number(f.quantity),
      city: f.city,
      university: f.university || null,
      educationLevel: f.educationLevel || null,
      delivery: f.delivery,
      shippingCost: f.delivery === "en_persona" ? 0 : num(f.shippingCost) || 0,
      legalAccepted: true,
    };
    try {
      if (editing) {
        await api(`/api/products/${initial!.id}`, { method: "PATCH", body });
        toast("Cambios guardados");
        router.push(`/producto/${initial!.id}`);
      } else {
        const r = await api<{ id: string }>("/api/products", { method: "POST", body });
        toast("¡Producto publicado!");
        router.push(`/producto/${r.id}`);
      }
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPublishing(false);
    }
  };

  const previewPrice = num(f.price);
  const off = discountPct(previewPrice, f.originalPrice ? num(f.originalPrice) : null);

  return (
    <div className="mx-auto max-w-3xl">
      {/* Stepper */}
      <ol className="mb-8 grid grid-cols-5 gap-2" aria-label="Pasos">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => i < step && go(i)}
              disabled={i > step}
              className="group w-full text-left"
              aria-current={i === step ? "step" : undefined}
            >
              <span className={cn("block h-1.5 rounded-full transition-colors", i <= step ? "bg-brand-600" : "bg-ink-100")} />
              <span className={cn("mt-2 hidden text-xs font-semibold sm:block", i === step ? "text-ink-900" : "text-ink-400")}>
                {i + 1}. {s}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mb-6 text-sm font-semibold text-brand-600 sm:hidden">Paso {step + 1} de 5 · {STEPS[step]}</p>

      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={step}
          custom={dir}
          initial={{ opacity: 0, x: 24 * dir }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 * dir }}
          transition={{ duration: 0.22 }}
        >
          {step === 0 && (
            <section>
              <h2 className="text-2xl font-extrabold">¿Qué quieres vender?</h2>
              <p className="mt-1 text-sm text-ink-500">Elige la categoría que mejor describe tu producto.</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setF((x) => ({ ...x, categoryId: c.id, subcategory: x.categoryId === c.id ? x.subcategory : "" }))}
                    className={cn(
                      "flex flex-col items-start gap-4 rounded-2xl border-2 p-4 text-left transition",
                      f.categoryId === c.id ? "border-ink-900 bg-ink-50" : "border-ink-100 hover:border-ink-300",
                    )}
                  >
                    <span className={cn("grid size-11 place-items-center rounded-xl bg-gradient-to-br text-white", c.gradient)}>
                      <CategoryIcon name={c.icon} className="size-5" />
                    </span>
                    <span className="text-sm font-bold leading-tight">{c.name}</span>
                  </button>
                ))}
              </div>
              {cat && (
                <div className="mt-6">
                  <p className="label">Subcategoría (opcional)</p>
                  <div className="flex flex-wrap gap-2">
                    {cat.subcategories.map((s) => (
                      <button key={s} type="button" onClick={() => set("subcategory", f.subcategory === s ? "" : s)} className={cn("chip", f.subcategory === s && "chip-active")}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {(f.categoryId === "apuntes" || f.categoryId === "libros") && (
                <div className="mt-6 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
                  <ShieldAlert className="size-5 shrink-0" />
                  <p>Solo puedes vender ejemplares originales y apuntes de elaboración propia. No se permiten fotocopias de libros, PDF protegidos, exámenes filtrados ni copias no autorizadas.</p>
                </div>
              )}
            </section>
          )}

          {step === 1 && (
            <section>
              <h2 className="text-2xl font-extrabold">Añade fotos</h2>
              <p className="mt-1 text-sm text-ink-500">Hasta {MAX_IMAGES} fotos. La primera será la portada. Usa buena luz y muestra el estado real.</p>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void addFiles(e.dataTransfer.files);
                }}
                className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4"
              >
                {f.images.map((src, i) => (
                  <div key={src} className="group relative aspect-square overflow-hidden rounded-2xl bg-ink-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Foto ${i + 1}`} className="size-full object-cover" />
                    {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-ink-900 px-2 py-0.5 text-[10px] font-bold text-white">Portada</span>}
                    <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                      {i > 0 && (
                        <button type="button" onClick={() => set("images", [src, ...f.images.filter((x) => x !== src)])} className="grid size-8 place-items-center rounded-full bg-white shadow" aria-label="Usar como portada">
                          <Star className="size-4" />
                        </button>
                      )}
                      <button type="button" onClick={() => set("images", f.images.filter((x) => x !== src))} className="grid size-8 place-items-center rounded-full bg-white text-sale-500 shadow" aria-label="Eliminar foto">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {uploads.map((u) => (
                  <div key={u.id} className="grid aspect-square place-items-center rounded-2xl bg-ink-50">
                    <div className="text-center">
                      <Spinner className="size-6 text-brand-600" />
                      <p className="mt-2 text-xs font-semibold text-ink-500">{u.pct}%</p>
                    </div>
                  </div>
                ))}
                {f.images.length + uploads.length < MAX_IMAGES && (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 text-ink-500 transition hover:border-brand-500 hover:text-brand-600"
                  >
                    <ImagePlus className="size-7" />
                    <span className="text-xs font-semibold">Añadir fotos</span>
                  </button>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple capture={undefined} className="sr-only" onChange={(e) => { void addFiles(e.target.files); e.target.value = ""; }} />
            </section>
          )}

          {step === 2 && (
            <section className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold">Detalles del producto</h2>
                <p className="mt-1 text-sm text-ink-500">Cuanta más información, antes se vende.</p>
              </div>
              <div>
                <label htmlFor="title" className="label">Título</label>
                <input id="title" className="input" maxLength={120} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="Ej.: Cálculo de una variable – Stewart, 8.ª edición" />
              </div>
              <div>
                <label htmlFor="desc" className="label">Descripción</label>
                <textarea id="desc" className="input" rows={5} maxLength={4000} value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="Estado, edición, si tiene subrayados, qué incluye…" />
                <p className="mt-1 text-right text-xs text-ink-400">{f.description.length}/4000</p>
              </div>
              <div>
                <p className="label">Estado</p>
                <div className="flex flex-wrap gap-2">
                  {CONDITIONS.map((c) => (
                    <button key={c.id} type="button" onClick={() => set("condition", c.id)} className={cn("chip", f.condition === c.id && "chip-active")}>{c.label}</button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="price" className="label">Precio (€)</label>
                  <input id="price" className="input" inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value)} placeholder="0,00" />
                </div>
                <div>
                  <label htmlFor="oprice" className="label">Precio original (opcional)</label>
                  <input id="oprice" className="input" inputMode="decimal" value={f.originalPrice} onChange={(e) => set("originalPrice", e.target.value)} placeholder="Precio sin descuento" />
                </div>
                <div>
                  <label htmlFor="qty" className="label">Cantidad</label>
                  <input id="qty" className="input" type="number" min={1} max={999} value={f.quantity} onChange={(e) => set("quantity", e.target.value)} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="brand" className="label">Marca o editorial (opcional)</label>
                  <input id="brand" className="input" maxLength={60} value={f.brand} onChange={(e) => set("brand", e.target.value)} />
                </div>
                <div>
                  <label htmlFor="level" className="label">Nivel educativo (opcional)</label>
                  <select id="level" className="input" value={f.educationLevel} onChange={(e) => set("educationLevel", e.target.value)}>
                    <option value="">Sin especificar</option>
                    {EDUCATION_LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="city" className="label">Ciudad</label>
                  <input id="city" className="input" maxLength={60} value={f.city} onChange={(e) => set("city", e.target.value)} placeholder="Madrid" />
                </div>
                <div>
                  <label htmlFor="uni" className="label">Universidad o centro (opcional)</label>
                  <input id="uni" className="input" maxLength={120} value={f.university} onChange={(e) => set("university", e.target.value)} />
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section>
              <h2 className="text-2xl font-extrabold">¿Cómo lo entregarás?</h2>
              <p className="mt-1 text-sm text-ink-500">El comprador verá estas opciones antes de comprar.</p>
              <div className="mt-6 grid gap-3">
                {DELIVERY_OPTIONS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => set("delivery", d.id)}
                    className={cn("flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition", f.delivery === d.id ? "border-ink-900 bg-ink-50" : "border-ink-100 hover:border-ink-300")}
                  >
                    <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                      {d.id === "en_persona" ? <Users className="size-5" /> : d.id === "envio" ? <Truck className="size-5" /> : <MapPin className="size-5" />}
                    </span>
                    <span className="flex-1">
                      <span className="block font-bold">{d.label}</span>
                      <span className="text-sm text-ink-500">{d.description}</span>
                    </span>
                    {f.delivery === d.id && <Check className="size-5" />}
                  </button>
                ))}
              </div>
              {(f.delivery === "envio" || f.delivery === "ambas") && (
                <div className="mt-5 max-w-xs">
                  <label htmlFor="ship" className="label">Gastos de envío (€)</label>
                  <input id="ship" className="input" inputMode="decimal" value={f.shippingCost} onChange={(e) => set("shippingCost", e.target.value)} placeholder="0 = envío gratis" />
                </div>
              )}
            </section>
          )}

          {step === 4 && (
            <section>
              <h2 className="text-2xl font-extrabold">Revisa tu anuncio</h2>
              <p className="mt-1 text-sm text-ink-500">Así lo verán los compradores.</p>
              <div className="mt-6 grid gap-6 rounded-3xl border border-ink-100 p-4 sm:grid-cols-[220px_1fr] sm:p-6">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {f.images[0] && <img src={f.images[0]} alt="" className="size-full object-cover" />}
                  <span className={cn("absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase", f.condition === "nuevo" ? "bg-ink-900 text-white" : "bg-eco-50 text-eco-600")}>
                    {f.condition === "nuevo" ? "Nuevo" : "Segunda mano"}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-500">{cat?.name}{f.subcategory && ` · ${f.subcategory}`}</p>
                  <h3 className="mt-1 text-xl font-extrabold">{f.title}</h3>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className={cn("text-2xl font-extrabold", off > 0 && "text-sale-500")}>{formatPrice(previewPrice || 0)}</span>
                    {off > 0 && <span className="text-sm text-ink-400 line-through">{formatPrice(num(f.originalPrice))}</span>}
                  </p>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-xs text-ink-500">Estado</dt><dd className="font-semibold">{conditionLabel(f.condition)}</dd></div>
                    <div><dt className="text-xs text-ink-500">Cantidad</dt><dd className="font-semibold">{f.quantity}</dd></div>
                    <div><dt className="text-xs text-ink-500">Ubicación</dt><dd className="font-semibold">{f.city}</dd></div>
                    <div><dt className="text-xs text-ink-500">Entrega</dt><dd className="font-semibold">{DELIVERY_OPTIONS.find((d) => d.id === f.delivery)?.label}</dd></div>
                  </dl>
                  <p className="mt-4 line-clamp-4 whitespace-pre-line text-sm text-ink-600">{f.description}</p>
                  <p className="mt-3 text-xs text-ink-400">{f.images.length} {f.images.length === 1 ? "foto" : "fotos"} · Vendedor: {me?.profile.displayName ?? user?.displayName}</p>
                </div>
              </div>
              {!editing && (
                <label className="mt-6 flex items-start gap-3 rounded-2xl bg-ink-50 p-4 text-sm text-ink-700">
                  <input type="checkbox" checked={legal} onChange={(e) => setLegal(e.target.checked)} className="mt-0.5 size-4 accent-ink-900" />
                  <span>Confirmo que el producto es mío, que la descripción es veraz y que no es una copia pirateada, un PDF protegido, un examen filtrado ni material sin autorización.</span>
                </label>
              )}
            </section>
          )}
        </motion.div>
      </AnimatePresence>

      {error && <p className="mt-6 rounded-xl bg-sale-50 px-4 py-3 text-sm font-medium text-sale-500" role="alert">{error}</p>}

      <div className="sticky bottom-16 z-10 -mx-4 mt-8 flex items-center justify-between gap-3 border-t border-ink-100 bg-white/95 px-4 py-4 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0">
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="btn-ghost">
          <ArrowLeft className="size-4" /> Atrás
        </button>
        {step < 4 ? (
          <button type="button" onClick={() => go(step + 1)} disabled={step === 1 && uploads.length > 0} className="btn-primary px-8">
            Continuar <ArrowRight className="size-4" />
          </button>
        ) : (
          <button type="button" onClick={publish} disabled={publishing} className="btn-brand px-8">
            {publishing && <Spinner className="size-4" />} {editing ? "Guardar cambios" : "Publicar producto"}
          </button>
        )}
      </div>
    </div>
  );
}
