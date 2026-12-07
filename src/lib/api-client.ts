"use client";

import { firebaseClient } from "./firebase/client";

export class ClientApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Calls our route handlers, attaching the current user's Firebase ID token. */
export async function api<T = unknown>(
  path: string,
  init: Omit<RequestInit, "body"> & { body?: unknown } = {},
): Promise<T> {
  const { auth } = firebaseClient();
  const token = auth?.currentUser ? await auth.currentUser.getIdToken() : null;
  const res = await fetch(path, {
    ...init,
    headers: {
      ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* empty */
  }
  if (!res.ok) {
    const msg = (data as { error?: string })?.error || "No se ha podido completar la acción.";
    throw new ClientApiError(res.status, msg);
  }
  return data as T;
}

export const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Se ha producido un error inesperado.";
