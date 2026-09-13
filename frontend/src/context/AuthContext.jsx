import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("carbonchain_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("carbonchain_token")));

  useEffect(() => {
    async function refresh() {
      if (!localStorage.getItem("carbonchain_token")) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
        localStorage.setItem("carbonchain_user", JSON.stringify(data.user));
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    refresh();
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin: user?.role === "admin",
      isCompany: user?.role === "company",
      async login(payload) {
        const { data } = await api.post("/auth/login", payload);
        localStorage.setItem("carbonchain_token", data.token);
        localStorage.setItem("carbonchain_user", JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
      },
      async register(payload) {
        const { data } = await api.post("/auth/register", payload);
        localStorage.setItem("carbonchain_token", data.token);
        localStorage.setItem("carbonchain_user", JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
      },
      logout() {
        localStorage.removeItem("carbonchain_token");
        localStorage.removeItem("carbonchain_user");
        setUser(null);
      },
      setUser
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
