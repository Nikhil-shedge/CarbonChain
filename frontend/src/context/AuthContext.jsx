import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

function saveSession(data) {
  localStorage.setItem("carbonchain_token", data.token);
  localStorage.setItem("carbonchain_user", JSON.stringify(data.user));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("carbonchain_user");
    return stored ? JSON.parse(stored) : null;
  });

  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem("carbonchain_token"))
  );

  useEffect(() => {
    async function refresh() {
      if (!localStorage.getItem("carbonchain_token")) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/auth/me");

        setUser(data.user);
        localStorage.setItem(
          "carbonchain_user",
          JSON.stringify(data.user)
        );
      } catch {
        localStorage.removeItem("carbonchain_token");
        localStorage.removeItem("carbonchain_user");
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

      async loginAdmin(payload) {
        const { data } = await api.post("/auth/login", payload);

        return data;
      },

      async sendCompanyOtp(email) {
        const { data } = await api.post(
          "/auth/company/send-otp",
          { email }
        );

        return data;
      },

      async verifyAdminOtp(payload) {
        const { data } = await api.post(
          "/auth/admin/verify-otp",
          payload
        );

        saveSession(data);
        setUser(data.user);

        return data.user;
      },

      async verifyCompanyOtp(payload) {
        const { data } = await api.post(
          "/auth/company/verify-otp",
          payload
        );

        saveSession(data);
        setUser(data.user);

        return data.user;
      },

      async register(payload) {
        const { data } = await api.post(
          "/auth/register",
          payload
        );

        saveSession(data);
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

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
