"use client";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api-client";
import type { PublicProfile } from "@/lib/types";
import { Spinner } from "@/components/ui/primitives";
import { authErrorMessage } from "@/lib/firebase/auth-errors";
import { firebaseClient, isFirebaseClientConfigured } from "@/lib/firebase/client";
import { GoogleIcon, NotConfigured } from "./AuthShell";

function safeNext(n: string | null) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/cuenta";
}

function GoogleButton({ next }: { next: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: "select_account" });
            await signInWithPopup(firebaseClient().auth!, provider);
            router.replace(next);
          } catch (e) {
            setError(authErrorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
        className="btn-outline h-12 w-full"
      >
        {busy ? <Spinner className="size-4" /> : <GoogleIcon />} Continuar con Google
      </button>
      {error && <p className="mt-2 text-sm text-sale-500" role="alert">{error}</p>}
    </>
  );
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-ink-400">
      <span className="h-px flex-1 bg-ink-200" /> o con tu correo <span className="h-px flex-1 bg-ink-200" />
    </div>
  );
}

function PasswordInput({ value, onChange, autoComplete, id }: { value: string; onChange: (v: string) => void; autoComplete: string; id: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? "text" : "password"} className="input pr-11" value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required minLength={autoComplete === "new-password" ? 8 : undefined} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [user, loading, next, router]);

  if (!isFirebaseClientConfigured) return <NotConfigured />;
  return (
    <>
      <GoogleButton next={next} />
      <Divider />
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            await signInWithEmailAndPassword(firebaseClient().auth!, email, password);
            router.replace(next);
          } catch (err) {
            setError(authErrorMessage(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <div>
          <label htmlFor="email" className="label">Correo electrónico</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="tu@correo.com" />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="label">Contraseña</label>
            <Link href="/recuperar" className="mb-1.5 text-xs font-semibold text-brand-600">¿Has olvidado la contraseña?</Link>
          </div>
          <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" />
        </div>
        {error && <p className="text-sm text-sale-500" role="alert">{error}</p>}
        <button disabled={busy} className="btn-primary h-12 w-full">{busy && <Spinner className="size-4" />} Iniciar sesión</button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500">
        ¿No tienes cuenta? <Link href={`/registro${next !== "/cuenta" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-600">Regístrate gratis</Link>
      </p>
    </>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const { refresh } = useAuth();

  if (!isFirebaseClientConfigured) return <NotConfigured />;
  if (sent)
    return (
      <div className="rounded-3xl border border-ink-100 p-6 text-center">
        <MailCheck className="mx-auto size-10 text-brand-600" />
        <h2 className="mt-3 text-lg font-bold">Revisa tu correo</h2>
        <p className="mt-1 text-sm text-ink-500">Te hemos enviado un enlace a <strong>{email}</strong> para verificar tu cuenta. Necesitas verificarla para vender y comprar.</p>
        <button onClick={() => router.replace(next)} className="btn-primary mt-6">Continuar</button>
      </div>
    );
  return (
    <>
      <GoogleButton next={next} />
      <Divider />
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
          setBusy(true);
          setError("");
          try {
            const { auth } = firebaseClient();
            const cred = await createUserWithEmailAndPassword(auth!, email, password);
            await updateProfile(cred.user, { displayName: name.trim() });
            // The profile may already have been bootstrapped from the email; set the real name.
            const me = await api<{ profile: PublicProfile }>("/api/me");
            await api("/api/me", { method: "PATCH", body: { ...me.profile, displayName: name.trim(), photoURL: undefined } });
            await refresh();
            await sendEmailVerification(cred.user, { url: `${window.location.origin}/cuenta` });
            setSent(true);
          } catch (err) {
            setError(authErrorMessage(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <div>
          <label htmlFor="name" className="label">Nombre y apellidos</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required minLength={2} placeholder="Lucía Martín" />
        </div>
        <div>
          <label htmlFor="email" className="label">Correo electrónico</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="tu@correo.com" />
        </div>
        <div>
          <label htmlFor="password" className="label">Contraseña</label>
          <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="new-password" />
          <p className="mt-1.5 text-xs text-ink-400">Mínimo 8 caracteres.</p>
        </div>
        <label className="flex items-start gap-2.5 text-sm text-ink-600">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 size-4 accent-ink-900" required />
          <span>Acepto las <Link href="/normas" className="font-semibold text-brand-600">normas de la comunidad</Link> y la política de privacidad.</span>
        </label>
        {error && <p className="text-sm text-sale-500" role="alert">{error}</p>}
        <button disabled={busy || !terms} className="btn-primary h-12 w-full">{busy && <Spinner className="size-4" />} Crear cuenta</button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500">
        ¿Ya tienes cuenta? <Link href="/acceso" className="font-semibold text-brand-600">Inicia sesión</Link>
      </p>
    </>
  );
}

export function ResetForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  if (!isFirebaseClientConfigured) return <NotConfigured />;
  if (done)
    return (
      <div className="rounded-3xl border border-ink-100 p-6 text-center">
        <MailCheck className="mx-auto size-10 text-brand-600" />
        <p className="mt-3 text-sm text-ink-600">Si existe una cuenta con <strong>{email}</strong>, recibirás un correo con instrucciones para restablecer la contraseña.</p>
        <Link href="/acceso" className="btn-primary mt-6">Volver a iniciar sesión</Link>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await sendPasswordResetEmail(firebaseClient().auth!, email, { url: `${window.location.origin}/acceso` });
          setDone(true);
        } catch (err) {
          const code = (err as { code?: string }).code;
          if (code === "auth/user-not-found") setDone(true);
          else setError(authErrorMessage(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div>
        <label htmlFor="email" className="label">Correo electrónico</label>
        <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      </div>
      {error && <p className="text-sm text-sale-500" role="alert">{error}</p>}
      <button disabled={busy} className="btn-primary h-12 w-full">{busy && <Spinner className="size-4" />} Enviar enlace</button>
      <p className="text-center text-sm"><Link href="/acceso" className="font-semibold text-brand-600">Volver</Link></p>
    </form>
  );
}
