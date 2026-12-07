"use client";

import { motion } from "framer-motion";
import { Heart, MapPin } from "lucide-react";
import Link from "next/link";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { ProductImage, Stars } from "@/components/ui/primitives";
import { conditionLabel } from "@/lib/constants";
import { cn, discountPct, formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export function FavoriteButton({ productId, className, size = "md" }: { productId: string; className?: string; size?: "md" | "lg" }) {
  const { ids, toggle } = useFavorites();
  const active = ids.has(productId);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void toggle(productId);
      }}
      aria-pressed={active}
      aria-label={active ? "Quitar de favoritos" : "Añadir a favoritos"}
      className={cn(
        "grid place-items-center rounded-full bg-white/95 shadow-sm backdrop-blur transition hover:scale-105",
        size === "md" ? "size-9" : "size-11 border border-ink-200",
        className,
      )}
    >
      <Heart className={cn(size === "md" ? "size-[18px]" : "size-5", active ? "fill-sale-500 text-sale-500" : "text-ink-800")} />
    </motion.button>
  );
}

export function ProductCard({ product: p, priority }: { product: Product; priority?: boolean }) {
  const off = discountPct(p.price, p.originalPrice);
  return (
    <div className="group relative">
      <Link href={`/producto/${p.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-50">
          <ProductImage
            src={p.images[0]}
            alt={p.title}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="transition-transform duration-500 group-hover:scale-[1.04]"
            preload={priority}
          />
          <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
                p.isNew ? "bg-ink-900 text-white" : "bg-eco-50 text-eco-600",
              )}
            >
              {p.isNew ? "Nuevo" : "Segunda mano"}
            </span>
            {off > 0 && (
              <span className="rounded-full bg-sale-500 px-2.5 py-1 text-[11px] font-bold text-white">-{off}%</span>
            )}
          </div>
          <FavoriteButton productId={p.id} className="absolute right-2.5 top-2.5" />
          {p.status === "sold" && (
            <div className="absolute inset-0 grid place-items-center bg-white/60 text-sm font-bold uppercase tracking-widest text-ink-900">
              Vendido
            </div>
          )}
        </div>
        <div className="px-0.5 pt-3">
          <div className="flex items-baseline gap-2">
            <span className={cn("text-[17px] font-extrabold", off ? "text-sale-500" : "text-ink-900")}>{formatPrice(p.price)}</span>
            {off > 0 && <span className="text-xs text-ink-400 line-through">{formatPrice(p.originalPrice!)}</span>}
          </div>
          <h3 className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-ink-700">{p.title}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
            <span className="font-medium text-ink-600">{conditionLabel(p.condition)}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-0.5">
              <MapPin className="size-3" />
              {p.city}
            </span>
          </div>
          <div className="mt-1.5">
            <Stars value={p.seller?.ratingAvg ?? 0} count={p.seller?.ratingCount ?? 0} />
          </div>
        </div>
      </Link>
    </div>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: Product[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

export function ProductRail({ products }: { products: Product[] }) {
  return (
    <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 lg:[&>*:nth-child(n+6)]:hidden">
      {products.map((p) => (
        <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}
