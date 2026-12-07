"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

type FavState = {
  ids: Set<string>;
  toggle: (productId: string) => Promise<void>;
  reload: () => Promise<void>;
};

const Ctx = createContext<FavState | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const reload = useCallback(async () => {
    if (!user) return setIds(new Set());
    try {
      const r = await api<{ ids: string[] }>("/api/favorites?idsOnly=1");
      setIds(new Set(r.ids));
    } catch {
      /* ignore */
    }
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with auth user
    void reload();
  }, [reload]);

  const toggle = useCallback(
    async (productId: string) => {
      if (!user) {
        router.push(`/acceso?next=${encodeURIComponent(pathname)}`);
        return;
      }
      const had = ids.has(productId);
      setIds((s) => {
        const n = new Set(s);
        if (had) n.delete(productId);
        else n.add(productId);
        return n;
      });
      try {
        await api(`/api/favorites/${productId}`, { method: had ? "DELETE" : "POST" });
        toast(had ? "Eliminado de favoritos" : "Guardado en favoritos");
      } catch (e) {
        setIds((s) => {
          const n = new Set(s);
          if (had) n.add(productId);
          else n.delete(productId);
          return n;
        });
        toast(errorMessage(e), "error");
      }
    },
    [user, ids, router, pathname, toast],
  );

  return <Ctx.Provider value={{ ids, toggle, reload }}>{children}</Ctx.Provider>;
}

export function useFavorites() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useFavorites must be used inside FavoritesProvider");
  return c;
}
