import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Info, Sparkles, XCircle } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RequireAuth } from "@/lib/auth/auth-context";
import { useI18n } from "@/lib/i18n";
import { api, fmtDay, type Appointment, type SuggestedVisit } from "@/lib/api";

export const Route = createFileRoute("/appointments")({
  head: () => ({
    meta: [
      { title: "Appointments — Mama's Line" },
      {
        name: "description",
        content: "Your personal appointment plans and suggested ANC visits.",
      },
      { property: "og:title", content: "Appointments — Mama's Line" },
      {
        property: "og:description",
        content: "Your personal appointment plans and suggested ANC visits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <RequireAuth>
      <Appointments />
    </RequireAuth>
  ),
});

function Appointments() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["appointments"],
    queryFn: () =>
      api<{ appointments: Appointment[]; suggested: SuggestedVisit[] }>("/api/appointments"),
  });

  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["appointments"] });
    qc.invalidateQueries({ queryKey: ["unread"] });
    qc.invalidateQueries({ queryKey: ["notifications"] });
  };

  const create = useMutation({
    mutationFn: () =>
      api("/api/appointments", {
        method: "POST",
        body: { title, place: place || null, date, time: time || null, notes: notes || null },
      }),
    onSuccess: () => {
      setTitle("");
      setPlace("");
      setDate("");
      setTime("");
      setNotes("");
      setError(null);
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Failed"),
  });

  const cancel = useMutation({
    mutationFn: (id: string) => api(`/api/appointments/${id}/cancel`, { method: "POST" }),
    onSuccess: invalidate,
  });

  const items = data?.appointments ?? [];
  const suggested = data?.suggested ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = items.filter((a) => !a.cancelled && a.date >= today);
  const pastOrCancelled = items.filter((a) => a.cancelled || a.date < today);

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{t("appointments")}</h1>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" />
            {t("plansNote")}
          </p>
        </div>

        {/* Add appointment */}
        <section className="rounded-3xl border bg-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CalendarPlus className="size-5 text-primary" />
            {t("addAppointment")}
          </h2>
          <form
            className="mt-4 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              create.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="ap-title">{t("appointmentTitle")}</Label>
              <Input
                id="ap-title"
                required
                minLength={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="ap-date">{t("appointmentDate")}</Label>
                <Input
                  id="ap-date"
                  type="date"
                  required
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ap-time">{t("appointmentTime")}</Label>
                <Input
                  id="ap-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ap-place">{t("appointmentPlace")}</Label>
                <Input
                  id="ap-place"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder={t("hospital")}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ap-notes">{t("notes")}</Label>
              <Input
                id="ap-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("notes")}
              />
            </div>
            {error && (
              <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={create.isPending}>
              {t("addAppointment")}
            </Button>
          </form>
        </section>

        {/* Your plans */}
        <section className="rounded-3xl border bg-card p-6">
          <h2 className="text-lg font-bold">{t("yourPlans")}</h2>
          {isLoading ? (
            <p className="mt-4 text-sm text-muted-foreground">…</p>
          ) : upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">{t("noAppointments")}</p>
          ) : (
            <ul className="mt-4 divide-y">
              {upcoming.map((a) => (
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
                      {a.notes ? ` · ${a.notes}` : ""}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full text-destructive hover:border-destructive"
                    disabled={cancel.isPending}
                    onClick={() => cancel.mutate(a.id)}
                  >
                    <XCircle className="size-4" />
                    {t("cancelAppointment")}
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {pastOrCancelled.length > 0 && (
            <ul className="mt-4 space-y-2">
              {pastOrCancelled.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-muted/50 p-3 text-sm"
                >
                  <span className="min-w-0 truncate text-muted-foreground line-through">
                    {fmtDay(a.date)} · {a.title}
                  </span>
                  {a.cancelled && (
                    <span className="shrink-0 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-bold text-destructive">
                      {t("cancelledLabel")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Suggested ANC visits — clearly NOT confirmed bookings */}
        {suggested.length > 0 && (
          <section className="rounded-3xl border border-dashed bg-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="size-5 text-teal" />
              {t("suggestedVisits")}
            </h2>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" />
              {t("suggestedDisclaimer")}
            </p>
            <ul className="mt-4 space-y-3">
              {suggested.map((v) => (
                <li
                  key={v.isoDate}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl bg-muted/50 p-3"
                >
                  <div className="grid size-14 place-items-center rounded-2xl bg-secondary text-center text-xs font-bold leading-tight text-primary">
                    {v.date}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{v.title}</p>
                    <p className="text-sm text-muted-foreground">{t("appointmentPlace")}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => {
                        setTitle(v.title.replace("Suggested ", ""));
                        setDate(v.isoDate);
                        setError(null);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <CalendarPlus className="size-4" />
                      {t("addAppointment")}
                    </Button>
                    <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                      {t("suggestedBadge")}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </AppShell>
  );
}
