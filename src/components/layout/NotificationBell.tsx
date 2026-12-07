"use client";

import { collection, limit, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api-client";
import { firebaseClient } from "@/lib/firebase/client";
import { timeAgo } from "@/lib/format";

type N = { id: string; title: string; body: string; link: string; read: boolean; createdAt: string };

export function NotificationBell() {
  const { user } = useAuth();
  const [items, setItems] = useState<N[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { db } = firebaseClient();
    if (!user || !db) return;
    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(20),
    );
    return onSnapshot(
      q,
      (snap) =>
        setItems(
          snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              title: x.title,
              body: x.body,
              link: x.link,
              read: x.read,
              createdAt: x.createdAt?.toDate?.().toISOString() ?? new Date().toISOString(),
            };
          }),
        ),
      () => setItems([]),
    );
  }, [user]);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!user) return null;
  const unread = items.filter((i) => !i.read).length;

  const openPanel = async () => {
    setOpen((o) => !o);
    if (unread) void api("/api/notifications/read", { method: "POST", body: {} }).catch(() => {});
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={openPanel}
        className="relative grid size-10 place-items-center rounded-full text-ink-800 hover:bg-ink-100"
        aria-label={`Notificaciones${unread ? `, ${unread} sin leer` : ""}`}
      >
        <Bell className="size-[21px]" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-sale-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-(--shadow-lift)"
          >
            <div className="border-b border-ink-100 px-4 py-3 text-sm font-bold">Notificaciones</div>
            <div className="max-h-96 overflow-y-auto">
              {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink-500">No tienes notificaciones.</p>}
              {items.map((n) => (
                <Link
                  key={n.id}
                  href={n.link}
                  onClick={() => setOpen(false)}
                  className="block border-b border-ink-50 px-4 py-3 hover:bg-ink-50"
                >
                  <div className="flex items-start gap-2">
                    {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-600" />}
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                      <p className="line-clamp-2 text-xs text-ink-500">{n.body}</p>
                      <p className="mt-1 text-[11px] text-ink-400">{timeAgo(n.createdAt)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
