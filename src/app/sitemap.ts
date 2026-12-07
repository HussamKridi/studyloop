import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { getCategories, listProducts } from "@/lib/server/catalog";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), listProducts({ sort: "recientes" })]);
  const base = SITE.url;
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    ...["/explorar", "/categorias", "/segunda-mano", "/ofertas", "/normas"].map((p) => ({ url: `${base}${p}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...categories.map((c) => ({ url: `${base}/categorias/${c.id}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${base}/producto/${p.id}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
