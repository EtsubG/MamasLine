import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bot,
  CalendarDays,
  ChevronRight,
  MapPin,
  Phone,
  Pill,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { AddPregnancy } from "@/components/app/add-pregnancy";
import { Progress } from "@/components/ui/progress";
import { useAuth, RequireAuth } from "@/lib/auth/auth-context";
import { useI18n } from "@/lib/i18n";
import {
  api,
  fmtDay,
  type Appointment,
  type PregnancySummary,
  type SuggestedVisit,
} from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Home — Mama's Line" },
      {
        name: "description",
        content: "Your pregnancy week, ANC visits, medications and emergency help.",
      },
      { property: "og:title", content: "Home — Mama's Line" },
      {
        property: "og:description",
        content: "Your pregnancy week, ANC visits, medications and emergency help.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  ),
});

function Dashboard() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["summary"],
    queryFn: () => api<{ pregnancy: PregnancySummary | null }>("/api/pregnancy/summary"),
  });
  const { data: apptData } = useQuery({
    queryKey: ["appointments"],
    queryFn: () =>
      api<{ appointments: Appointment[]; suggested: SuggestedVisit[] }>("/api/appointments"),
  });
  const p = data?.pregnancy ?? null;
  const today = new Date().toISOString().slice(0, 10);
  const myPlans =
    (apptData?.appointments ?? []).filter((a) => !a.cancelled && a.date >= today).slice(0, 3) ?? [];
  const tiles = [
    { icon: CalendarDays, label: t("appointments"), to: "/appointments" as const },
    { icon: Pill, label: t("medications"), to: "/medications" as const },
    { icon: MapPin, label: t("map"), to: "/map" as const },
    { icon: Bot, label: t("advisor"), to: "/advisor" as const },
  ];
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <p className="text-muted-foreground">{t("hello")},</p>
          <h1 className="text-3xl font-bold">{user?.name ?? ""} 👋</h1>
        </div>

        {isLoading ? (
          <section className="rounded-3xl border bg-card p-6 text-sm text-muted-foreground">
            …
          </section>
        ) : !p ? (
          <AddPregnancy />
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-3">
              <section className="relative overflow-hidden rounded-3xl bg-hero p-6 text-primary-foreground shadow-soft lg:col-span-2">
                <div className="absolute -right-16 -top-16 size-56 rounded-full bg-primary-foreground/10" />
                <div className="relative flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-primary-foreground/80">{p.trimesterLabel}</p>
                    <p className="text-6xl font-extrabold">
                      {t("week")} {p.week}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold">{Math.max(0, p.daysToDue)}</p>
                    <p className="text-sm text-primary-foreground/80">{t("daysToDue")}</p>
                  </div>
                </div>
                <Progress
                  value={p.progress}
                  className="relative mt-6 h-2.5 bg-primary-foreground/25 *:bg-primary-foreground"
                />
                <div className="relative mt-2 flex justify-between text-xs text-primary-foreground/75">
                  <span>1</span>
                  <span>13</span>
                  <span>27</span>
                  <span>40</span>
                </div>
              </section>
              <section className="rounded-3xl border bg-card p-6">
                <div className="grid size-12 place-items-center rounded-2xl bg-accent text-2xl">
                  🥭
                </div>
                <p className="mt-4 font-semibold">{p.babySize}</p>
                <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
                  <Sparkles className="size-4 shrink-0 text-teal" />
                  {p.tip[lang]}
                </p>
              </section>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {tiles.map((tl) => (
                <Link
                  key={tl.label}
                  to={tl.to}
                  className="group rounded-2xl border bg-card p-4 transition hover:border-primary hover:shadow-soft"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <tl.icon className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold">{tl.label}</p>
                </Link>
              ))}
            </div>

            <section className="flex flex-col gap-4 rounded-3xl border border-destructive/30 bg-destructive/5 p-5 sm:flex-row sm:items-center">
              <AlertTriangle className="size-8 shrink-0 text-destructive" />
              <p className="flex-1 text-sm">{t("sosInfo")}</p>
              <a
                href="tel:907"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-destructive px-6 py-3.5 font-bold text-destructive-foreground shadow-soft transition hover:opacity-90"
              >
                <Phone className="size-5" />
                {t("sos")}
              </a>
            </section>

            <div className="grid gap-6 lg:grid-cols-3">
              <section className="rounded-3xl border bg-card p-6 lg:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold">{t("upcoming")}</h2>
                  <Link
                    to="/appointments"
                    className="flex items-center text-sm font-medium text-primary"
                  >
                    {t("viewAll")}
                    <ChevronRight className="size-4" />
                  </Link>
                </div>
                {myPlans.length === 0 && (p?.suggestedVisits ?? []).length === 0 ? (
                  <p className="py-6 text-sm text-muted-foreground">{t("noVisits")}</p>
                ) : (
                  <ul className="divide-y">
                    {myPlans.map((a) => (
                      <li
                        key={a.id}
                        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3"
                      >
                        <div className="grid size-14 place-items-center rounded-2xl bg-secondary text-center text-xs font-bold leading-tight text-primary">
                          {fmtDay(a.date)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{a.title}</p>
                          <p className="truncate text-sm text-muted-foreground">
                            {a.place ?? t("appointmentPlace")}
                          </p>
                        </div>
                        <span className="text-sm font-semibold">{a.time ?? ""}</span>
                      </li>
                    ))}
                    {(p?.suggestedVisits ?? []).map((v) => (
                      <li
                        key={v.isoDate}
                        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3"
                      >
                        <div className="grid size-14 place-items-center rounded-2xl bg-secondary/60 text-center text-xs font-bold leading-tight text-primary/80">
                          {v.date}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{v.title}</p>
                          <p className="truncate text-sm text-muted-foreground">
                            {t("appointmentPlace")}
                          </p>
                        </div>
                        <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                          {t("suggestedBadge")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="rounded-3xl border bg-card p-6">
                <h2 className="mb-4 text-lg font-bold">
                  {t("medications")} · {t("takeNow")}
                </h2>
                <ul className="space-y-3">
                  {p.meds.map((m) => (
                    <li key={m.name} className="flex items-center gap-3 rounded-2xl bg-muted p-3">
                      <Pill className="size-5 shrink-0 text-teal" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.dose}</p>
                      </div>
                      <span className="text-sm font-semibold">{m.time}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
