import type { ProductFilters } from "./types";

export type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | undefined) => {
  if (!v) return undefined;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
};

/** URL query (Spanish keys) → ProductFilters. */
export function parseFilters(sp: SP, base: ProductFilters = {}): ProductFilters {
  const tipo = one(sp.tipo);
  return {
    ...base,
    q: one(sp.q) ?? base.q,
    category: base.category ?? one(sp.categoria),
    subcategory: one(sp.sub),
    minPrice: num(one(sp.min)),
    maxPrice: num(one(sp.max)),
    condition: one(sp.estado)?.split(",").filter(Boolean),
    city: one(sp.ciudad),
    university: one(sp.universidad),
    level: one(sp.nivel),
    type: base.type ?? (tipo === "nuevo" || tipo === "segunda-mano" ? tipo : undefined),
    minRating: num(one(sp.valoracion)),
    deals: base.deals ?? one(sp.ofertas) === "1",
    sort: one(sp.orden) ?? "relevancia",
  };
}
