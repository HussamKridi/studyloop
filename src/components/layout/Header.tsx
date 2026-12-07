"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  PlusCircle,
  Search,
  Shield,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { Avatar, CategoryIcon, Logo } from "@/components/ui/primitives";
import type { CategoryDef } from "@/lib/constants";
import { cn } from "@/lib/format";
import { NotificationBell } from "./NotificationBell";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/explorar", label: "Explorar" },
  { href: "/categorias", label: "Categorías", mega: true },
  { href: "/segunda-mano", label: "Segunda mano" },
  { href: "/ofertas", label: "Ofertas" },
];

function SearchBar({ className, autoFocus }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/explorar?q=${encodeURIComponent(q.trim())}` : "/explorar");
      }}
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-ink-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        type="search"
        placeholder="Busca libros, calculadoras, apuntes…"
        aria-label="Buscar productos"
        className="h-11 w-full rounded-full border border-transparent bg-ink-100 pl-11 pr-24 text-sm text-ink-900 placeholder:text-ink-400 transition focus:border-ink-900 focus:bg-white focus:outline-none"
      />
      <button type="submit" className="btn-primary btn-sm absolute right-1 top-1 h-9">
        Buscar
      </button>
    </form>
  );
}

function AccountMenu() {
  const { user, me, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (loading) return <span className="skeleton size-10 rounded-full" />;
  if (!user)
    return (
      <Link href="/acceso" className="btn-ghost btn-sm hidden sm:inline-flex">
        <User className="size-4" /> Acceder
      </Link>
    );
  const name = me?.profile.displayName || user.displayName || "Mi cuenta";
  const links = [
    { href: "/cuenta", label: "Mi cuenta", icon: User },
    { href: "/cuenta/productos", label: "Mis productos", icon: Package },
    { href: "/cuenta/compras", label: "Mis compras", icon: ShoppingBag },
    { href: "/cuenta/mensajes", label: "Mensajes", icon: MessageCircle },
  ];
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="rounded-full ring-offset-2 hover:ring-2 hover:ring-ink-200" aria-label="Menú de cuenta" aria-expanded={open}>
        <Avatar name={name} src={me?.profile.photoURL ?? user.photoURL} size={36} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 shadow-(--shadow-lift)"
          >
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-bold">{name}</p>
              {me && <p className="truncate text-xs text-ink-500">@{me.profile.username}</p>}
            </div>
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-ink-50">
                <l.icon className="size-4 text-ink-500" /> {l.label}
              </Link>
            ))}
            {me?.isAdmin && (
              <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                <Shield className="size-4" /> Administración
              </Link>
            )}
            <button
              onClick={async () => {
                setOpen(false);
                await signOut();
                router.push("/");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-700 hover:bg-ink-50"
            >
              <LogOut className="size-4 text-ink-500" /> Cerrar sesión
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Header({ categories }: { categories: CategoryDef[] }) {
  const pathname = usePathname();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close overlays on route change
    setMobileOpen(false);
    setMega(false);
  }, [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <div className="bg-ink-900 text-center text-[12.5px] font-medium text-white/90">
        <div className="container-page flex h-9 items-center justify-center gap-2">
          <span className="hidden sm:inline">📚 Material nuevo y de segunda mano</span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span>Publica tu primer producto gratis en menos de 2 minutos</span>
        </div>
      </div>
      <header
        className={cn(
          "sticky top-0 z-40 border-b bg-white/90 backdrop-blur-xl transition-shadow",
          scrolled ? "border-ink-100 shadow-[0_4px_20px_-12px_rgb(11_16_32/0.25)]" : "border-transparent",
        )}
      >
        <div className="container-page flex h-16 items-center gap-3 lg:gap-6">
          <button className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-ink-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Abrir menú">
            <Menu className="size-6" />
          </button>
          <Logo />
          <Suspense fallback={<div className="hidden flex-1 md:block" />}>
            <SearchBar className="hidden flex-1 md:block lg:max-w-xl" />
          </Suspense>
          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <Link href="/vender" className="btn-brand btn-sm mr-1 hidden lg:inline-flex">
              <PlusCircle className="size-4" /> Vender
            </Link>
            <NotificationBell />
            <Link href="/cuenta/favoritos" className="hidden size-10 place-items-center rounded-full text-ink-800 hover:bg-ink-100 sm:grid" aria-label="Favoritos">
              <Heart className="size-[21px]" />
            </Link>
            <Link href="/carrito" className="relative grid size-10 place-items-center rounded-full text-ink-800 hover:bg-ink-100" aria-label={`Carrito, ${count} productos`}>
              <ShoppingBag className="size-[21px]" />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4 }}
                  animate={{ scale: 1 }}
                  className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white"
                >
                  {count}
                </motion.span>
              )}
            </Link>
            <AccountMenu />
          </div>
        </div>
        <div className="container-page pb-3 md:hidden">
          <Suspense fallback={<div className="h-11" />}>
            <SearchBar />
          </Suspense>
        </div>
        <nav className="relative hidden border-t border-ink-100 lg:block" onMouseLeave={() => setMega(false)} aria-label="Navegación principal">
          <div className="container-page flex h-12 items-center gap-1">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onMouseEnter={() => setMega(Boolean(n.mega))}
                className={cn(
                  "relative flex h-12 items-center gap-1 px-3 text-sm font-semibold transition-colors",
                  isActive(n.href) ? "text-ink-900" : "text-ink-500 hover:text-ink-900",
                  n.label === "Ofertas" && "text-sale-500 hover:text-sale-500",
                )}
              >
                {n.label}
                {n.mega && <ChevronDown className="size-3.5" />}
                {isActive(n.href) && <motion.span layoutId="nav-underline" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ink-900" />}
              </Link>
            ))}
            <Link href="/vender" className={cn("flex h-12 items-center px-3 text-sm font-semibold", isActive("/vender") ? "text-brand-700" : "text-brand-600 hover:text-brand-800")}>
              Vender
            </Link>
          </div>
          <AnimatePresence>
            {mega && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="absolute inset-x-0 top-12 z-40 border-y border-ink-100 bg-white shadow-(--shadow-lift)"
              >
                <div className="container-page grid grid-cols-4 gap-x-8 gap-y-6 py-8 xl:grid-cols-7">
                  {categories.map((c) => (
                    <div key={c.id}>
                      <Link href={`/categorias/${c.id}`} className="mb-3 flex items-center gap-2 text-sm font-bold text-ink-900 hover:text-brand-700">
                        <span className={cn("grid size-8 place-items-center rounded-lg bg-gradient-to-br text-white", c.gradient)}>
                          <CategoryIcon name={c.icon} className="size-4" />
                        </span>
                        <span className="leading-tight">{c.name}</span>
                      </Link>
                      <ul className="space-y-1.5">
                        {c.subcategories.map((s) => (
                          <li key={s}>
                            <Link href={`/categorias/${c.id}?sub=${encodeURIComponent(s)}`} className="text-[13px] text-ink-500 hover:text-ink-900">
                              {s}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink-950/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white lg:hidden"
              aria-label="Menú"
            >
              <div className="flex h-16 items-center justify-between border-b border-ink-100 px-4">
                <Logo />
                <button onClick={() => setMobileOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-ink-100" aria-label="Cerrar menú">
                  <X className="size-5" />
                </button>
              </div>
              <div className="p-4">
                <Link href="/vender" className="btn-brand w-full">
                  <PlusCircle className="size-4" /> Vender un producto
                </Link>
              </div>
              <nav className="px-2">
                {NAV.filter((n) => !n.mega).map((n) => (
                  <Link key={n.href} href={n.href} className={cn("block rounded-xl px-3 py-3 text-[15px] font-semibold", isActive(n.href) ? "bg-ink-100" : "hover:bg-ink-50", n.label === "Ofertas" && "text-sale-500")}>
                    {n.label}
                  </Link>
                ))}
              </nav>
              <p className="mt-4 px-5 text-xs font-bold uppercase tracking-wider text-ink-400">Categorías</p>
              <div className="grid gap-1 p-2">
                {categories.map((c) => (
                  <Link key={c.id} href={`/categorias/${c.id}`} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-ink-50">
                    <span className={cn("grid size-9 place-items-center rounded-xl bg-gradient-to-br text-white", c.gradient)}>
                      <CategoryIcon name={c.icon} className="size-4" />
                    </span>
                    {c.name}
                  </Link>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Navegación rápida">
        <div className="grid h-16 grid-cols-5">
          {[
            { href: "/", label: "Inicio", icon: Home },
            { href: "/explorar", label: "Explorar", icon: Compass },
            { href: "/vender", label: "Vender", icon: PlusCircle, accent: true },
            { href: "/cuenta/favoritos", label: "Favoritos", icon: Heart },
            { href: "/cuenta", label: "Cuenta", icon: LayoutGrid },
          ].map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={cn("flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold", isActive(t.href) && !(t.href === "/cuenta" && pathname.startsWith("/cuenta/favoritos")) ? "text-ink-900" : "text-ink-400")}
            >
              {t.accent ? (
                <span className="-mt-5 grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-electric-500 text-white shadow-[0_8px_20px_-6px_rgb(101_38_242/0.7)]">
                  <t.icon className="size-6" />
                </span>
              ) : (
                <t.icon className="size-[22px]" />
              )}
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
