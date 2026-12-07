import { AlertTriangle } from "lucide-react";

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-24 w-full" />
      ))}
    </div>
  );
}

export function ErrorBox({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-sale-500/20 bg-sale-50 p-4 text-sm text-sale-500">
      <AlertTriangle className="size-5 shrink-0" />
      <p className="flex-1">{text}</p>
      {onRetry && <button onClick={onRetry} className="btn-outline btn-sm">Reintentar</button>}
    </div>
  );
}
