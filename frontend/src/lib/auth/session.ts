// Token + user persisted in localStorage; the API decides what's real.
export type Role = "mother" | "health_worker" | "admin";
export type Session = { token: string; userId: string; role: Role; email: string; name: string };

const KEY = "ml-session";

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}
export function setSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function clearSession() {
  localStorage.removeItem(KEY);
}
