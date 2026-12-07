"use client";

import { collection, limit, onSnapshot, orderBy, query, where, type Timestamp } from "firebase/firestore";
import { ArrowLeft, MessageCircle, Send } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar, EmptyState, ProductImage, Spinner } from "@/components/ui/primitives";
import { api, errorMessage } from "@/lib/api-client";
import { firebaseClient } from "@/lib/firebase/client";
import { cn, formatDateTime, timeAgo } from "@/lib/format";
import { PageTitle } from "./DashboardNav";
import { ErrorBox } from "./States";

type Conv = {
  id: string;
  participants: string[];
  productId: string;
  productTitle: string;
  productImage: string | null;
  participantInfo: Record<string, { displayName: string; username: string; photoURL: string | null }>;
  lastMessage: string | null;
  lastMessageAt: string;
  unread: Record<string, number>;
};
type Msg = { id: string; senderId: string; text: string; createdAt: string | null };

const iso = (t: Timestamp | null | undefined) => (t ? t.toDate().toISOString() : null);

function Thread({ conv, uid, onBack }: { conv: Conv; uid: string; onBack: () => void }) {
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const toast = useToast();
  const bottom = useRef<HTMLDivElement>(null);
  const other = conv.participantInfo[conv.participants.find((p) => p !== uid)!];

  useEffect(() => {
    const { db } = firebaseClient();
    if (!db) return;
    const q = query(collection(db, "conversations", conv.id, "messages"), orderBy("createdAt", "asc"), limit(300));
    const unsub = onSnapshot(q, { includeMetadataChanges: false }, (snap) =>
      setMsgs(snap.docs.map((d) => ({ id: d.id, senderId: d.get("senderId"), text: d.get("text"), createdAt: iso(d.get("createdAt")) }))),
    );
    void api(`/api/conversations/${conv.id}/read`, { method: "POST", body: {} }).catch(() => {});
    return unsub;
  }, [conv.id]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    if (msgs?.length && conv.unread?.[uid]) void api(`/api/conversations/${conv.id}/read`, { method: "POST", body: {} }).catch(() => {});
  }, [msgs, conv.id, conv.unread, uid]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setSending(true);
    try {
      await api(`/api/conversations/${conv.id}/messages`, { method: "POST", body: { text: t } });
      setText("");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-16rem)] min-h-[460px] flex-col">
      <div className="flex items-center gap-3 border-b border-ink-100 p-3">
        <button onClick={onBack} className="grid size-9 place-items-center rounded-full hover:bg-ink-100 md:hidden" aria-label="Volver"><ArrowLeft className="size-4" /></button>
        <Avatar name={other?.displayName ?? "?"} src={other?.photoURL} size={36} />
        <div className="min-w-0 flex-1">
          <Link href={`/vendedor/${other?.username}`} className="block truncate text-sm font-bold hover:underline">{other?.displayName}</Link>
          <Link href={`/producto/${conv.productId}`} className="block truncate text-xs text-ink-500 hover:underline">{conv.productTitle}</Link>
        </div>
        <Link href={`/producto/${conv.productId}`} className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-ink-50">
          <ProductImage src={conv.productImage} alt="" sizes="44px" />
        </Link>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto bg-ink-50/50 p-4">
        {msgs === null && <div className="grid h-full place-items-center"><Spinner className="text-ink-400" /></div>}
        {msgs?.length === 0 && <p className="py-10 text-center text-sm text-ink-500">Escribe el primer mensaje. Pregunta por el estado, la entrega o lo que necesites.</p>}
        {msgs?.map((m) => {
          const mine = m.senderId === uid;
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[78%] rounded-2xl px-3.5 py-2 text-sm", mine ? "rounded-br-md bg-ink-900 text-white" : "rounded-bl-md bg-white shadow-sm")}>
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <p className={cn("mt-0.5 text-right text-[10px]", mine ? "text-white/50" : "text-ink-400")}>{m.createdAt ? formatDateTime(m.createdAt) : "Enviando…"}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-ink-100 p-3">
        <input className="input rounded-full" value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe un mensaje…" maxLength={2000} aria-label="Mensaje" />
        <button disabled={sending || !text.trim()} className="btn-primary size-11 shrink-0 p-0" aria-label="Enviar">
          {sending ? <Spinner className="size-4" /> : <Send className="size-4" />}
        </button>
      </form>
    </div>
  );
}

export function Messages() {
  const { user } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const active = params.get("c");
  const [convs, setConvs] = useState<Conv[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const { db } = firebaseClient();
    if (!db || !user) return;
    const q = query(collection(db, "conversations"), where("participants", "array-contains", user.uid), orderBy("lastMessageAt", "desc"), limit(100));
    return onSnapshot(
      q,
      (snap) =>
        setConvs(
          snap.docs.map((d) => {
            const x = d.data();
            return { ...(x as Conv), id: d.id, lastMessageAt: iso(x.lastMessageAt) ?? new Date().toISOString() };
          }),
        ),
      () => setError("No se han podido cargar tus conversaciones."),
    );
  }, [user]);

  if (!user) return null;
  const current = convs?.find((c) => c.id === active);

  return (
    <>
      <PageTitle title="Mensajes" subtitle="Tus conversaciones con compradores y vendedores." />
      {error && <ErrorBox text={error} />}
      {convs && convs.length === 0 ? (
        <EmptyState icon={<MessageCircle className="size-6" />} title="No tienes mensajes" text="Cuando contactes con un vendedor o alguien te escriba, aparecerá aquí." action={<Link href="/explorar" className="btn-primary">Explorar productos</Link>} />
      ) : (
        <div className="grid overflow-hidden rounded-3xl border border-ink-100 md:grid-cols-[300px_1fr]">
          <ul className={cn("max-h-[calc(100vh-16rem)] min-h-[460px] overflow-y-auto border-ink-100 md:border-r", current && "hidden md:block")}>
            {convs === null && Array.from({ length: 4 }).map((_, i) => <li key={i} className="skeleton m-3 h-16" />)}
            {convs?.map((c) => {
              const other = c.participantInfo[c.participants.find((p) => p !== user.uid)!];
              const unread = c.unread?.[user.uid] ?? 0;
              return (
                <li key={c.id}>
                  <button onClick={() => router.replace(`/cuenta/mensajes?c=${c.id}`, { scroll: false })} className={cn("flex w-full items-center gap-3 border-b border-ink-50 p-3 text-left hover:bg-ink-50", c.id === active && "bg-ink-50")}>
                    <Avatar name={other?.displayName ?? "?"} src={other?.photoURL} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className={cn("truncate text-sm", unread ? "font-extrabold" : "font-semibold")}>{other?.displayName}</p>
                        <span className="shrink-0 text-[11px] text-ink-400">{timeAgo(c.lastMessageAt)}</span>
                      </div>
                      <p className="truncate text-xs text-ink-500">{c.productTitle}</p>
                      <p className={cn("truncate text-xs", unread ? "font-semibold text-ink-900" : "text-ink-400")}>{c.lastMessage ?? "Nueva conversación"}</p>
                    </div>
                    {unread > 0 && <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">{unread}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={cn(!current && "hidden md:block")}>
            {current ? (
              <Thread key={current.id} conv={current} uid={user.uid} onBack={() => router.replace("/cuenta/mensajes")} />
            ) : (
              <div className="grid h-full min-h-[460px] place-items-center text-sm text-ink-400">Selecciona una conversación</div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
