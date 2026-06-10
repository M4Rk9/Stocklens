"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getAccessToken, getMe, loginUser, registerUser, setAccessToken } from "./api";
import { User } from "./types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, displayName: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unauthorized = () => { setAccessToken(null); setUser(null); queryClient.clear(); };
    window.addEventListener("stocklens:unauthorized", unauthorized);
    if (!getAccessToken()) { setLoading(false); return () => window.removeEventListener("stocklens:unauthorized", unauthorized); }
    getMe().then(setUser).catch(unauthorized).finally(() => setLoading(false));
    return () => window.removeEventListener("stocklens:unauthorized", unauthorized);
  }, [queryClient]);

  async function login(email: string, password: string) {
    const response = await loginUser({ email, password });
    queryClient.clear(); setAccessToken(response.accessToken); setUser(response.user);
  }
  async function register(email: string, displayName: string, password: string) {
    const response = await registerUser({ email, displayName, password });
    queryClient.clear(); setAccessToken(response.accessToken); setUser(response.user);
  }
  function logout() { queryClient.clear(); setAccessToken(null); setUser(null); }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
