import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { api, ApiError, type User } from "@/lib/api";
import { clearSession, getSession, setSession, type Role, type Session } from "./session";

type AuthCtx = {
  user: User | null;
  role: Role;
  status: "loading" | "authed" | "guest";
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string | undefined;
    role?: Role;
    language?: string;
  }) => Promise<void>;
  updateAccount: (input: {
    name?: string;
    phone?: string | null;
    language?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
};
const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<"loading" | "authed" | "guest">("loading");

  // Validate the stored token against the API on load.
  useEffect(() => {
    const stored = getSession();
    if (!stored) {
      setStatus("guest");
      return;
    }
    api<{ user: User }>("/api/auth/me")
      .then(({ user }) => {
        setUser(user);
        setStatus("authed");
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) clearSession();
        setStatus("guest");
      });
  }, []);

  const persist = (token: string, u: User) => {
    const session: Session = { token, userId: u.id, role: u.role, email: u.email, name: u.name };
    setSession(session);
    setUser(u);
    setStatus("authed");
  };

  return (
    <Ctx.Provider
      value={{
        user,
        role: user?.role ?? "mother",
        status,
        login: async (email, password) => {
          const res = await api<{ token: string; user: User }>("/api/auth/login", {
            method: "POST",
            body: { email, password },
          });
          persist(res.token, res.user);
        },
        register: async (input) => {
          const { phone, ...rest } = input;
          const res = await api<{ token: string; user: User }>("/api/auth/register", {
            method: "POST",
            body: { ...rest, ...(phone ? { phone } : {}) },
          });
          persist(res.token, res.user);
        },
        updateAccount: async (input) => {
          const { user } = await api<{ user: User }>("/api/auth/me", {
            method: "PATCH",
            body: input,
          });
          const stored = getSession();
          if (stored) {
            setSession({ ...stored, name: user.name, role: user.role, email: user.email });
          }
          setUser(user);
        },
        logout: async () => {
          try {
            await api("/api/auth/logout", { method: "POST" });
          } catch {
            // token already invalid — local clear is enough
          }
          clearSession();
          setUser(null);
          setStatus("guest");
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside AuthProvider");
  return c;
}

export function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, status, role } = useAuth();
  if (status === "loading") return null; // wait for /me; avoids wrong redirects on SSR
  if (status === "guest") return <Navigate to="/login" />;
  if (roles && user && !roles.includes(role)) return <Navigate to="/dashboard" />;
  return <>{children}</>;
}
