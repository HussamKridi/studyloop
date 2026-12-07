"use client";

import { onIdTokenChanged, signOut as fbSignOut, type User } from "firebase/auth";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { firebaseClient, isFirebaseClientConfigured } from "@/lib/firebase/client";
import type { PublicProfile } from "@/lib/types";

type Me = { profile: PublicProfile; email: string | null; isAdmin: boolean };

type AuthState = {
  configured: boolean;
  loading: boolean;
  user: User | null;
  me: Me | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(isFirebaseClientConfigured);

  const load = useCallback(async () => {
    try {
      const r = await api<Me & { claimsUpdated?: boolean }>("/api/me");
      // Pick up a newly granted admin claim without signing out.
      if (r.claimsUpdated) await firebaseClient().auth?.currentUser?.getIdToken(true);
      setMe(r);
    } catch {
      setMe(null);
    }
  }, []);

  useEffect(() => {
    const { auth } = firebaseClient();
    if (!auth) return;
    let lastUid: string | null = null;
    return onIdTokenChanged(auth, async (u) => {
      setUser(u);
      if (u && u.uid !== lastUid) {
        lastUid = u.uid;
        await load();
      } else if (!u) {
        lastUid = null;
        setMe(null);
      }
      setLoading(false);
    });
  }, [load]);

  const signOut = useCallback(async () => {
    const { auth } = firebaseClient();
    if (auth) await fbSignOut(auth);
  }, []);

  return (
    <Ctx.Provider
      value={{ configured: isFirebaseClientConfigured, loading, user, me, refresh: load, signOut }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
