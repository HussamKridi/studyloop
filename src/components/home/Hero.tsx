"use client";

import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const tiles = [
  { src: "/demo/book-violet.svg", label: "Libros", price: "desde 5 €", cls: "col-span-2 row-span-2", rotate: -2 },
  { src: "/demo/calc-slate.svg", label: "Calculadoras", price: "-35 %", cls: "", rotate: 3 },
  { src: "/demo/headphones-violet.svg", label: "Tecnología", price: "Top ventas", cls: "", rotate: -3 },
  { src: "/demo/pens-amber.svg", label: "Papelería", price: "Nuevo", cls: "", rotate: 2 },
  { src: "/demo/backpack-navy.svg", label: "Mochilas", price: "Envío gratis", cls: "", rotate: -2 },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink-900 text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 size-[520px] rounded-full bg-brand-600/40 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 right-0 size-[520px] rounded-full bg-electric-500/30 blur-[120px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.07)_1px,transparent_0)] bg-[size:28px_28px]" />
      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/80 backdrop-blur">
            <Sparkles className="size-3.5 text-brand-300" /> El marketplace del material de estudio
          </span>
          <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">
            Estudiar mejor <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-brand-300 via-fuchsia-300 to-sky-300 bg-clip-text text-transparent">empieza aquí.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            Compra, vende y encuentra todo lo que necesitas para tu vida académica. Material nuevo y de segunda mano, todo en un mismo lugar.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/explorar" className="btn h-12 bg-white px-7 text-ink-900 hover:bg-ink-100">
              Explorar productos <ArrowRight className="size-4" />
            </Link>
            <Link href="/vender" className="btn h-12 border border-white/20 px-7 text-white hover:bg-white/10">
              Vender un producto
            </Link>
          </div>
          <ul className="mt-10 grid max-w-lg grid-cols-3 gap-4 text-xs text-white/60">
            <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-brand-300" /> Vendedores valorados</li>
            <li className="flex items-center gap-2"><Leaf className="size-4 text-emerald-300" /> Segunda vida al material</li>
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-sky-300" /> Sin material pirata</li>
          </ul>
        </motion.div>

        <div className="relative hidden w-full max-w-[560px] grid-cols-3 grid-rows-3 gap-3 sm:grid lg:ml-auto lg:gap-4" aria-hidden>
          {tiles.map((t, i) => (
            <motion.div
              key={t.src}
              initial={{ opacity: 0, y: 24, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: t.rotate }}
              transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 120, damping: 16 }}
              whileHover={{ rotate: 0, scale: 1.03 }}
              className={`relative overflow-hidden rounded-3xl bg-white shadow-2xl ${t.cls} ${i === 0 ? "aspect-square" : "aspect-square"}`}
            >
              <Image src={t.src} alt="" fill unoptimized className="object-cover" sizes="300px" />
              <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-2xl bg-white/90 px-3 py-2 text-ink-900 backdrop-blur">
                <span className="text-xs font-bold">{t.label}</span>
                <span className="rounded-full bg-ink-900 px-2 py-0.5 text-[10px] font-bold text-white">{t.price}</span>
              </div>
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="col-span-1 flex flex-col justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-electric-500 p-4"
          >
            <span className="text-3xl font-extrabold">-70 %</span>
            <span className="text-xs text-white/80">frente al precio nuevo en libros de segunda mano</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
