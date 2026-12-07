"use client";

import { Heart, MessageCircle, Package, Settings, ShoppingBag, Star, Store, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/primitives";
import { cn } from "@/lib/format";

export const DASH_LINKS = [
  { href: "/cuenta", label: "Mi cuenta", icon: User },
  { href: "/cuenta/productos", label: "Mis productos", icon: Package },
  { href: "/cuenta/compras", label: "Mis compras", icon: ShoppingBag },
  { href: "/cuenta/ventas", label: "Mis ventas", icon: Store },
  { href: "/cuenta/favoritos", label: "Favoritos", icon: Heart },
  { href: "/cuenta/mensajes", label: "Mensajes", icon: MessageCircle },
  { href: "/cuenta/valoraciones", label: "Valoraciones", icon: Star },
  { href: "/cuenta/configuracion", label: "Configuración", icon: Settings },
];

export function DashboardNav() {
  const pathname = usePathname();
  const { me, user } = useAuth();
  const active = (href: string) => (href === "/cuenta" ? pathname === "/cuenta" : pathname.startsWith(href));
  const name = me?.profile.displayName ?? user?.displayName ?? "";
  return (
    <aside className="lg:w-64 lg:shrink-0">
      <div className="hidden items-center gap-3 rounded-2xl bg-ink-50 p-4 lg:flex">
        <Avatar name={name || "?"} src={me?.profile.photoURL} size={44} />
        <div className="min-w-0">
          <p className="truncate font-bold">{name}</p>
          {me && <Link href={`/vendedor/${me.profile.username}`} className="text-xs font-semibold text-brand-600">Ver perfil público</Link>}
        </div>
      </div>
      <nav className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-4 lg:flex-col lg:gap-0.5 lg:px-0" aria-label="Panel de usuario">
        {DASH_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-semibold transition lg:rounded-xl lg:border-0 lg:px-3 lg:py-2.5",
              active(l.href) ? "border-ink-900 bg-ink-900 text-white lg:bg-ink-100 lg:text-ink-900" : "border-ink-200 text-ink-600 hover:bg-ink-50",
            )}
          >
            <l.icon className="size-4" /> {l.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
