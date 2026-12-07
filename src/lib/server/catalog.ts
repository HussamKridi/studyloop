import { orderedDocs } from "@/lib/server/query";
import "server-only";
import { cache } from "react";
import { adminDb, isAdminConfigured, isDemoMode } from "@/lib/firebase/admin";
import { DEFAULT_CATEGORIES, type CategoryDef } from "@/lib/constants";
import { normalize } from "@/lib/format";
import { SAMPLE_PRODUCTS, SAMPLE_REVIEWS, SAMPLE_USERS } from "@/lib/sample-data";
import type { Product, ProductFilters, PublicProfile, Review } from "@/lib/types";
import { docData, plain } from "./serialize";

export type BackendMode = "firebase" | "demo" | "unconfigured";
export const backendMode = (): BackendMode =>
  isAdminConfigured() ? "firebase" : isDemoMode() ? "demo" : "unconfigured";

/* ---------------------------------------------------------------- categories */

export const getCategories = cache(async (): Promise<CategoryDef[]> => {
  if (backendMode() !== "firebase") return DEFAULT_CATEGORIES;
  const snap = { docs: await orderedDocs(adminDb().collection("categories"), "order", "asc", 500) };
  if ((snap.docs.length === 0)) return DEFAULT_CATEGORIES;
  return snap.docs
    .map((d) => plain<CategoryDef>({ id: d.id, ...d.data() }))
    .filter((c) => c.active !== false);
});

/* ------------------------------------------------------------------ products */

// Upper bound of candidates fetched before in-memory filtering. Firestore has no
// full-text search; for larger catalogues plug in Algolia/Typesense (see README).
const CANDIDATE_LIMIT = 300;

async function fetchCandidates(f: ProductFilters): Promise<Product[]> {
  const mode = backendMode();
  if (mode === "demo") return SAMPLE_PRODUCTS;
  if (mode === "unconfigured") return [];
  let q: FirebaseFirestore.Query = adminDb().collection("products").where("status", "==", "active");
  if (f.category) q = q.where("categoryId", "==", f.category);
  if (f.type) q = q.where("isNew", "==", f.type === "nuevo");
  const snap = { docs: await orderedDocs(q, "createdAt", "desc", CANDIDATE_LIMIT) };
  return snap.docs.map((d) => plain<Product>({ id: d.id, ...d.data() }));
}

function score(p: Product, terms: string[]) {
  const t = normalize(p.title);
  const rest = normalize(`${p.description} ${p.brand ?? ""} ${p.subcategory ?? ""} ${p.university ?? ""}`);
  let s = 0;
  for (const w of terms) {
    if (t.includes(w)) s += 3;
    else if (rest.includes(w)) s += 1;
    else return -1;
  }
  return s;
}

export async function listProducts(f: ProductFilters = {}): Promise<Product[]> {
  let items = await fetchCandidates(f);
  const terms = f.q ? normalize(f.q).split(/\s+/).filter(Boolean) : [];
  const scores = new Map<string, number>();

  items = items.filter((p) => {
    if (p.status !== "active") return false;
    if (f.category && p.categoryId !== f.category) return false;
    if (f.subcategory && p.subcategory !== f.subcategory) return false;
    if (f.type === "nuevo" && !p.isNew) return false;
    if (f.type === "segunda-mano" && p.isNew) return false;
    if (f.minPrice != null && p.price < f.minPrice) return false;
    if (f.maxPrice != null && p.price > f.maxPrice) return false;
    if (f.condition?.length && !f.condition.includes(p.condition)) return false;
    if (f.city && !normalize(p.city).includes(normalize(f.city))) return false;
    if (f.university && !normalize(p.university ?? "").includes(normalize(f.university))) return false;
    if (f.level && p.educationLevel !== f.level) return false;
    if (f.minRating && (p.seller?.ratingAvg ?? 0) < f.minRating) return false;
    if (f.deals && !(p.originalPrice && p.originalPrice > p.price)) return false;
    if (terms.length) {
      const s = score(p, terms);
      if (s < 0) return false;
      scores.set(p.id, s);
    }
    return true;
  });

  const byDate = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);
  switch (f.sort) {
    case "recientes":
      items.sort(byDate);
      break;
    case "precio_asc":
      items.sort((a, b) => a.price - b.price);
      break;
    case "precio_desc":
      items.sort((a, b) => b.price - a.price);
      break;
    default: {
      // Relevance: text score, then featured, popularity and freshness.
      const pop = (p: Product) =>
        (scores.get(p.id) ?? 0) * 100 +
        (p.featured ? 30 : 0) +
        Math.log1p(p.favoritesCount) * 4 +
        Math.log1p(p.views) +
        Math.max(0, 14 - (Date.now() - Date.parse(p.createdAt)) / 86400000);
      items.sort((a, b) => pop(b) - pop(a));
    }
  }
  return f.limit ? items.slice(0, f.limit) : items;
}

export const getProduct = cache(async (id: string): Promise<Product | null> => {
  const mode = backendMode();
  if (mode === "demo") return SAMPLE_PRODUCTS.find((p) => p.id === id) ?? null;
  if (mode === "unconfigured") return null;
  return docData<Product>(await adminDb().collection("products").doc(id).get());
});

export async function getSimilar(p: Product, limit = 8) {
  const list = await listProducts({ category: p.categoryId, limit: limit + 1 });
  return list.filter((x) => x.id !== p.id).slice(0, limit);
}

export async function getHomeSections() {
  const all = await listProducts({});
  const trending = [...all]
    .sort((a, b) => b.views + b.favoritesCount * 5 - (a.views + a.favoritesCount * 5))
    .slice(0, 10);
  const recent = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  const secondHand = all.filter((p) => !p.isNew).slice(0, 10);
  const deals = all
    .filter((p) => p.originalPrice && p.originalPrice > p.price)
    .sort((a, b) => b.originalPrice! / b.price - a.originalPrice! / a.price)
    .slice(0, 10);
  const featured = all.filter((p) => p.featured).slice(0, 10);
  return { trending, recent, secondHand, deals, featured, total: all.length };
}

/* --------------------------------------------------------------------- users */

export const getProfileByUsername = cache(async (username: string): Promise<PublicProfile | null> => {
  const mode = backendMode();
  if (mode === "demo") return SAMPLE_USERS.find((u) => u.username === username) ?? null;
  if (mode === "unconfigured") return null;
  const snap = await adminDb().collection("users").where("username", "==", username).limit(1).get();
  return (snap.docs.length === 0) ? null : docData<PublicProfile>(snap.docs[0]);
});

export async function getSellerProducts(uid: string): Promise<Product[]> {
  const mode = backendMode();
  if (mode === "demo") return SAMPLE_PRODUCTS.filter((p) => p.sellerId === uid);
  if (mode === "unconfigured") return [];
  const snap = { docs: await orderedDocs(adminDb().collection("products").where("sellerId", "==", uid).where("status", "==", "active"), "createdAt", "desc", 60) };
  return snap.docs.map((d) => plain<Product>({ id: d.id, ...d.data() }));
}

export async function getSellerReviews(uid: string): Promise<Review[]> {
  const mode = backendMode();
  if (mode === "demo") return SAMPLE_REVIEWS.filter((r) => r.sellerId === uid);
  if (mode === "unconfigured") return [];
  const snap = { docs: await orderedDocs(adminDb().collection("reviews").where("sellerId", "==", uid), "createdAt", "desc", 30) };
  return snap.docs.map((d) => plain<Review>({ id: d.id, ...d.data() }));
}
