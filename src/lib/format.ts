const priceFmt = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
});

export const formatPrice = (n: number) => priceFmt.format(n);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "hace un momento";
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
  const d = Math.floor(diff / 86400);
  if (d < 30) return `hace ${d} ${d === 1 ? "día" : "días"}`;
  return formatDate(iso);
}

export const discountPct = (price: number, original: number | null) =>
  original && original > price ? Math.round((1 - price / original) * 100) : 0;

/** Lowercase, strip accents — used for search keywords and matching. */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

export function searchTokens(...parts: (string | null | undefined)[]) {
  const tokens = new Set<string>();
  for (const p of parts) {
    if (!p) continue;
    for (const w of normalize(p).split(/[^a-z0-9ñ]+/)) {
      if (w.length >= 2) tokens.add(w);
    }
  }
  return [...tokens].slice(0, 60);
}

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
