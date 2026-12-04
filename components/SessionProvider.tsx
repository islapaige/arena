"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getStore, type Profile, type Store, type User } from "@/lib/store";
import type { BurnLog } from "@/lib/plan";

type Session = {
  store: Store | null;
  user: User | null;
  profile: Profile | null;
  logs: BurnLog[];
  loading: boolean;
  refresh: () => Promise<void>;
};

const Ctx = createContext<Session>({ store: null, user: null, profile: null, logs: [], loading: true, refresh: async () => {} });

// Loads who is signed in, their profile and burn logs, once for the whole app.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [logs, setLogs] = useState<BurnLog[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const s = getStore();
    setStore(s);
    let u: User | null = null;
    try {
      u = await s.getUser();
    } catch {
      u = null;
    }
    setUser(u);
    try {
      if (u) {
        const [p, l] = await Promise.all([s.getProfile(), s.getLogs()]);
        setProfile(p);
        setLogs(l);
      } else {
        setProfile(null);
        setLogs([]);
      }
    } catch (e) {
      // Signed in, but the data couldn't be read: keep the person signed in
      // (the quiz or log screen will show the error when saving).
      console.error("Arena: could not load profile", e);
      setProfile(null);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <Ctx.Provider value={{ store, user, profile, logs, loading, refresh }}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);

// Sends people to the right place: no account → welcome, no quiz yet → quiz.
export function useGuard(need: "account" | "quiz") {
  const s = useSession();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (s.loading) return;
    if (!s.user) router.replace("/welcome/");
    else if (need === "quiz" && !s.profile?.skinType && !path.startsWith("/quiz")) router.replace("/quiz/");
  }, [s.loading, s.user, s.profile, need, router, path]);
  const ready = !s.loading && !!s.user && (need === "account" || !!s.profile?.skinType);
  return { ...s, ready };
}
