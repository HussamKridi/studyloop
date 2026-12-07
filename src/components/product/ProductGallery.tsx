"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/format";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((x) => (x + d + images.length) % images.length);
  const src = images[i];
  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {images.length > 1 && (
        <div className="scrollbar-none flex gap-2 overflow-x-auto lg:w-20 lg:flex-col">
          {images.map((im, k) => (
            <button
              key={im + k}
              onClick={() => setI(k)}
              className={cn("relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl border-2 lg:w-full", k === i ? "border-ink-900" : "border-transparent opacity-70 hover:opacity-100")}
              aria-label={`Ver foto ${k + 1}`}
            >
              <Image src={im} alt="" fill sizes="80px" className="object-cover" unoptimized={im.endsWith(".svg")} />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-3xl bg-ink-50 sm:aspect-square">
        <AnimatePresence mode="wait">
          <motion.div key={src} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
            <Image src={src} alt={`${title} — foto ${i + 1}`} fill preload={i === 0} sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" unoptimized={src.endsWith(".svg")} />
          </motion.div>
        </AnimatePresence>
        {images.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow" aria-label="Foto anterior"><ChevronLeft className="size-5" /></button>
            <button onClick={() => go(1)} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow" aria-label="Foto siguiente"><ChevronRight className="size-5" /></button>
            <span className="absolute bottom-3 right-3 rounded-full bg-ink-900/70 px-2.5 py-1 text-xs font-semibold text-white">{i + 1} / {images.length}</span>
          </>
        )}
      </div>
    </div>
  );
}
