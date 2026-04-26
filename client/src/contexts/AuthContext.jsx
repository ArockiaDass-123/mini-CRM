import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("mini-crm-token");
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((response) =>
        setUser({
          id: response.data._id || response.data.id,
          name: response.data.name,
          email: response.data.email,
        })
      )
      .catch(() => {
        localStorage.removeItem("mini-crm-token");
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(credentials) {
        const response = await api.post("/auth/login", credentials);
        localStorage.setItem("mini-crm-token", response.data.token);
        setUser(response.data.user);
        return response.data;
      },
      logout() {
        localStorage.removeItem("mini-crm-token");
        setUser(null);
      },
    }),
    [loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
