"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { SafeUser } from "@/lib/auth";

interface AuthContextValue {
  user: SafeUser | null;
  loading: boolean;
  ordersCount: number;
  messagesCount: number;
  refreshUser: () => Promise<SafeUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [ordersCount, setOrdersCount] = useState(0);
  const [messagesCount, setMessagesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        setOrdersCount(0);
        setMessagesCount(0);
        return null;
      }
      const data = (await res.json()) as {
        authenticated: boolean;
        user: SafeUser | null;
        ordersCount?: number;
        messagesCount?: number;
      };
      setUser(data.user ?? null);
      setOrdersCount(data.ordersCount ?? 0);
      setMessagesCount(data.messagesCount ?? 0);
      return data.user ?? null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    setUser(null);
    setOrdersCount(0);
    setMessagesCount(0);
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        ordersCount,
        messagesCount,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
