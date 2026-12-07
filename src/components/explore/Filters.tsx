"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { CONDITIONS, EDUCATION_LEVELS, SORT_OPTIONS, type CategoryDef } from "@/lib/constants";
import { cn } from "@/lib/format";

type Props = {
  categories: CategoryDef[];
  lockedCategory?: string;
  lockedType?: boolean;
};

function useQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const set = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    start(() => router.push(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };
  return { params, set, pending, clear: () => start(() => router.push(pathname, { scroll: false })) };
}

function FilterPanel({ categories, lockedCategory, lockedType }: Props) {
  const { params, set } = useQuery();
  const [min, setMin] = useState(params.get("min") ?? "");
  const [max, setMax] = useState(params.get("max") ?? "");
  const [city, setCity] = useState(params.get("ciudad") ?? "");
  const [uni, setUni] = useState(params.get("universidad") ?? "");
  const conditions = params.get("estado")?.split(",").filter(Boolean) ?? [];
  const cat = lockedCategory ?? params.get("categoria");
  const catDef = categories.find((c) => c.id === cat);

  const toggleCondition = (id: string) => {
    const next = conditions.includes(id) ? conditions.filter((c) => c !== id) : [...conditions, id];
    set({ estado: next.join(",") || null });
  };

  return (
    <div className="space-y-7">
      {!lockedCategory && (
        <fieldset>
          <legend className="mb-3 text-sm font-bold">Categoría</legend>
          <div className="space-y-1">
            <button onClick={() => set({ categoria: null, sub: null })} className={cn("block w-full rounded-lg px-2.5 py-1.5 text-left text-sm", !cat ? "bg-ink-100 font-semibold" : "text-ink-600 hover:bg-ink-50")}>
              Todas
            </button>
            {categories.map((c) => (
              <button key={c.id} onClick={() => set({ categoria: c.id, sub: null })} className={cn("block w-full rounded-lg px-2.5 py-1.5 text-left text-sm", cat === c.id ? "bg-ink-100 font-semibold" : "text-ink-600 hover:bg-ink-50")}>
                {c.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {catDef && (
        <fieldset>
          <legend className="mb-3 text-sm font-bold">Subcategoría</legend>
          <div className="flex flex-wrap gap-2">
            {catDef.subcategories.map((s) => (
              <button key={s} onClick={() => set({ sub: params.get("sub") === s ? null : s })} className={cn("chip h-8 text-xs", params.get("sub") === s && "chip-active")}>
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {!lockedType && (
        <fieldset>
          <legend className="mb-3 text-sm font-bold">Tipo</legend>
          <div className="flex gap-2">
            {[
              { id: null, label: "Todo" },
              { id: "nuevo", label: "Nuevo" },
              { id: "segunda-mano", label: "Segunda mano" },
            ].map((t) => (
              <button key={t.label} onClick={() => set({ tipo: t.id })} className={cn("chip", (params.get("tipo") ?? null) === t.id && "chip-active")}>
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-3 text-sm font-bold">Precio</legend>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            set({ min: min || null, max: max || null });
          }}
        >
          <input className="input h-10" inputMode="decimal" placeholder="Mín. €" aria-label="Precio mínimo" value={min} onChange={(e) => setMin(e.target.value)} />
          <span className="text-ink-400">–</span>
          <input className="input h-10" inputMode="decimal" placeholder="Máx. €" aria-label="Precio máximo" value={max} onChange={(e) => setMax(e.target.value)} />
          <button className="btn-primary btn-sm h-10 px-3">OK</button>
        </form>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-bold">Estado</legend>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-700">
              <input type="checkbox" checked={conditions.includes(c.id)} onChange={() => toggleCondition(c.id)} className="size-4 rounded accent-ink-900" />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-bold">Nivel educativo</legend>
        <select className="input h-10" value={params.get("nivel") ?? ""} onChange={(e) => set({ nivel: e.target.value || null })} aria-label="Nivel educativo">
          <option value="">Todos los niveles</option>
          {EDUCATION_LEVELS.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-bold">Ubicación</legend>
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            set({ ciudad: city.trim() || null, universidad: uni.trim() || null });
          }}
        >
          <input className="input h-10" placeholder="Ciudad" aria-label="Ciudad" value={city} onChange={(e) => setCity(e.target.value)} />
          <input className="input h-10" placeholder="Universidad o centro" aria-label="Universidad" value={uni} onChange={(e) => setUni(e.target.value)} />
          <button className="btn-outline btn-sm w-full">Aplicar</button>
        </form>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-bold">Valoración del vendedor</legend>
        <div className="flex flex-wrap gap-2">
          {[null, "4", "4.5"].map((v) => (
            <button key={v ?? "all"} onClick={() => set({ valoracion: v })} className={cn("chip", (params.get("valoracion") ?? null) === v && "chip-active")}>
              {v ? `${v.replace(".", ",")}★ o más` : "Todas"}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function SortSelect() {
  const { params, set } = useQuery();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-ink-500 sm:inline">Ordenar por</span>
      <select value={params.get("orden") ?? "relevancia"} onChange={(e) => set({ orden: e.target.value === "relevancia" ? null : e.target.value })} className="h-10 rounded-full border border-ink-200 bg-white pl-4 pr-8 text-sm font-semibold focus:border-ink-900 focus:outline-none">
        {SORT_OPTIONS.map((o) => (
          <option key={o.id} value={o.id}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export function ActiveFilterChips() {
  const { params, set, clear } = useQuery();
  const labels: Record<string, (v: string) => string> = {
    q: (v) => `“${v}”`,
    sub: (v) => v,
    min: (v) => `Desde ${v} €`,
    max: (v) => `Hasta ${v} €`,
    estado: (v) => v.split(",").map((c) => CONDITIONS.find((x) => x.id === c)?.label ?? c).join(", "),
    ciudad: (v) => v,
    universidad: (v) => v,
    nivel: (v) => EDUCATION_LEVELS.find((l) => l.id === v)?.label ?? v,
    tipo: (v) => (v === "nuevo" ? "Nuevo" : "Segunda mano"),
    valoracion: (v) => `${v}★ o más`,
  };
  const active = [...params.entries()].filter(([k]) => labels[k]);
  if (!active.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {active.map(([k, v]) => (
        <button key={k} onClick={() => set({ [k]: null })} className="chip h-8 gap-1 bg-ink-50 text-xs">
          {labels[k](v)} <X className="size-3" />
        </button>
      ))}
      <button onClick={clear} className="text-xs font-semibold text-brand-600 hover:underline">Limpiar filtros</button>
    </div>
  );
}

export function FiltersSidebar(props: Props) {
  const { pending } = useQuery();
  return (
    <aside className="hidden w-64 shrink-0 lg:block" aria-label="Filtros">
      <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pb-8 pr-2">
        <FilterPanel {...props} />
      </div>
      {pending && <div className="fixed inset-x-0 top-0 z-[60] h-0.5 animate-pulse bg-brand-600" />}
    </aside>
  );
}

export function FiltersMobile(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="chip lg:hidden">
        <SlidersHorizontal className="size-4" /> Filtros
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink-950/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-28 lg:hidden"
              role="dialog"
              aria-label="Filtros"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold">Filtros</h2>
                <button onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full bg-ink-100" aria-label="Cerrar filtros">
                  <X className="size-4" />
                </button>
              </div>
              <FilterPanel {...props} />
              <div className="fixed inset-x-0 bottom-0 border-t border-ink-100 bg-white p-4">
                <button onClick={() => setOpen(false)} className="btn-primary w-full">Ver resultados</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
