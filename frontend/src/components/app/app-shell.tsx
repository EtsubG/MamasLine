import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  CalendarDays,
  Home,
  LogOut,
  MapPin,
  User,
} from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { LangSelect, ThemeToggle } from "./top-controls";
import { useI18n, type TKey } from "@/lib/i18n";
import { api } from "@/lib/api";
import { clearSession } from "@/lib/auth/session";

const nav: {
  to: "/dashboard" | "/appointments" | "/map" | "/notifications" | "/profile";
  icon: typeof Home;
  key: TKey;
}[] = [
  { to: "/dashboard", icon: Home, key: "dashboard" },
  { to: "/appointments", icon: CalendarDays, key: "appointments" },
  { to: "/map", icon: MapPin, key: "map" },
  { to: "/notifications", icon: Bell, key: "notifications" },
  { to: "/profile", icon: User, key: "profile" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  const { data } = useQuery({
    queryKey: ["unread"],
    queryFn: () => api<{ unread: number }>("/api/notifications/unread-count"),
    refetchInterval: 30000,
  });

  const unread = data?.unread ?? 0;

  async function handleLogout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      clearSession();
      window.location.href = "/login";
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          <Link to="/dashboard">
            <Logo />
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <LangSelect />
            <ThemeToggle />

            <Link
              to="/notifications"
              aria-label={t("notifications")}
              className="relative grid size-9 place-items-center rounded-full hover:bg-secondary"
            >
              <Bell className="size-5" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                  {unread}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
              className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-destructive"
            >
              <LogOut className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="sticky top-22 hidden h-fit w-56 shrink-0 space-y-1 md:block">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{
                className: "bg-primary! text-primary-foreground! shadow-soft",
              }}
            >
              <n.icon className="size-5" /> {t(n.key)}
            </Link>
          ))}

          <div className="my-2 border-t" />

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="size-5" />
            Log out
          </button>
        </aside>

        <main className="min-w-0 flex-1 pb-24 md:pb-0">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card md:hidden">
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-muted-foreground"
            activeProps={{ className: "text-primary! font-semibold" }}
          >
            <n.icon className="size-5" /> {t(n.key)}
          </Link>
        ))}
      </nav>
    </div>
  );
}