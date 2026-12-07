import {
  Backpack,
  BookOpen,
  FlaskConical,
  Languages,
  Laptop,
  NotebookPen,
  PenTool,
  Shapes,
  Star,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/format";

const ICONS: Record<string, LucideIcon> = {
  BookOpen,
  NotebookPen,
  PenTool,
  Laptop,
  FlaskConical,
  Backpack,
  Languages,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? Shapes;
  return <I className={className} aria-hidden />;
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2", className)} aria-label="StudyLoop, inicio">
      <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-electric-500 shadow-[0_6px_18px_-6px_rgb(101_38_242/0.7)] transition-transform group-hover:rotate-6">
        <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M8.5 7.5a4.5 4.5 0 1 0 0 9c2.5 0 4-2 7-4.5s2-4.5 0-4.5a4.5 4.5 0 1 1 0 9" />
        </svg>
      </span>
      <span className={cn("text-[19px] font-extrabold tracking-tight", light ? "text-white" : "text-ink-900")}>
        Study<span className="text-brand-600">Loop</span>
      </span>
    </Link>
  );
}

export function Stars({ value, size = "sm", showValue = true, count }: { value: number; size?: "sm" | "md"; showValue?: boolean; count?: number }) {
  const s = size === "sm" ? "size-3.5" : "size-4.5";
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Valoración ${value.toFixed(1)} de 5`}>
      <span className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(s, i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-ink-200 text-ink-200")}
          />
        ))}
      </span>
      {showValue && <span className="text-xs font-semibold text-ink-700">{value ? value.toFixed(1) : "—"}</span>}
      {count != null && <span className="text-xs text-ink-400">({count})</span>}
    </span>
  );
}

export function Avatar({ name, src, size = 40, className }: { name: string; src?: string | null; size?: number; className?: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 360;
  if (src)
    return (
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        className={cn("shrink-0 rounded-full object-cover", className)}
        style={{ width: size, height: size }}
      />
    );
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-full font-bold text-white", className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 40) % 360} 75% 45%))`,
      }}
      aria-hidden
    >
      {initials || "?"}
    </span>
  );
}

export function ProductImage({
  src,
  alt,
  sizes,
  className,
  preload,
}: {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  preload?: boolean;
}) {
  if (!src) return <div className={cn("grid place-items-center bg-ink-100 text-ink-400", className)}>Sin foto</div>;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={cn("object-cover", className)}
      unoptimized={src.endsWith(".svg")}
      preload={preload}
    />
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-200 bg-ink-50/60 px-6 py-16 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-white text-brand-600 shadow-(--shadow-card)">{icon}</div>
      <h3 className="text-lg font-bold text-ink-900">{title}</h3>
      {text && <p className="mt-1.5 max-w-sm text-sm text-ink-500">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-block size-5 animate-spin rounded-full border-2 border-current border-r-transparent", className)}
      role="status"
      aria-label="Cargando"
    />
  );
}

export function SectionHeader({ title, subtitle, href, linkText = "Ver todo" }: { title: string; subtitle?: string; href?: string; linkText?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="shrink-0 text-sm font-semibold text-brand-600 hover:text-brand-800">
          {linkText} →
        </Link>
      )}
    </div>
  );
}
