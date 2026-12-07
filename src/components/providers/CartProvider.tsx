"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";

/** Snapshot kept client-side for display only. Prices are re-read on the server at checkout. */
export type CartItem = {
  productId: string;
  title: string;
  image: string | null;
  price: number;
  originalPrice: number | null;
  condition: string;
  maxQuantity: number;
  quantity: number;
  delivery: Product["delivery"];
  shippingCost: number;
  seller: { uid: string; displayName: string; username: string };
};

type CartState = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (p: Product, qty?: number) => void;
  setQuantity: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  removeMany: (ids: string[]) => void;
};

const KEY = "studyloop.cart.v1";
const Ctx = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* storage unavailable */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  }, [items, ready]);

  const add = useCallback((p: Product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === p.id ? { ...i, quantity: Math.min(i.quantity + qty, p.quantity) } : i,
        );
      }
      return [
        ...prev,
        {
          productId: p.id,
          title: p.title,
          image: p.images[0] ?? null,
          price: p.price,
          originalPrice: p.originalPrice,
          condition: p.condition,
          maxQuantity: p.quantity,
          quantity: Math.min(qty, p.quantity),
          delivery: p.delivery,
          shippingCost: p.shippingCost,
          seller: { uid: p.sellerId, displayName: p.seller.displayName, username: p.seller.username },
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((id: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === id ? { ...i, quantity: Math.max(1, Math.min(qty, i.maxQuantity)) } : i,
      ),
    );
  }, []);

  const remove = useCallback((id: string) => setItems((p) => p.filter((i) => i.productId !== id)), []);
  const removeMany = useCallback(
    (ids: string[]) => setItems((p) => p.filter((i) => !ids.includes(i.productId))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.price * i.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
      removeMany,
    }),
    [items, add, setQuantity, remove, clear, removeMany],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
