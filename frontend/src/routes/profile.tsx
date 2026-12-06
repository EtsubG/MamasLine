import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/components/app/app-shell";
import { useDarkMode } from "@/components/app/top-controls";
import { useAuth, RequireAuth } from "@/lib/auth/auth-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";
import { api, type PregnancySummary } from "@/lib/api";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile & settings — Mama's Line" },
      { name: "description", content: "Language, pregnancy tracker details and privacy settings." },
      { property: "og:title", content: "Profile & settings — Mama's Line" },
      {
        property: "og:description",
        content: "Language, pregnancy tracker details and privacy settings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  ),
});

function Card({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Profile() {
  const { t, lang, setLang } = useI18n();
  const { user, logout, updateAccount } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [dark, setDark] = useDarkMode();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setName(user?.name ?? "");
    setPhone(user?.phone ?? "");
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data } = useQuery({
    queryKey: ["summary"],
    queryFn: () => api<{ pregnancy: PregnancySummary | null }>("/api/pregnancy/summary"),
  });
  const p = data?.pregnancy ?? null;

  const [lmp, setLmp] = useState("");
  const [due, setDue] = useState("");
  useEffect(() => {
    if (p) {
      setLmp(p.lmpDate);
      setDue(p.dueDate);
    }
  }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveAccount = useMutation({
    mutationFn: () =>
      updateAccount({
        name: name.trim(),
        phone: phone.trim() || null,
        language: lang,
      }),
    onSuccess: () => setSaved(true),
  });

  const save = useMutation({
    mutationFn: () =>
      p
        ? api("/api/pregnancies/" + p.id, { method: "PATCH", body: { lmpDate: lmp } })
        : api("/api/pregnancies", { method: "POST", body: { lmpDate: lmp } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["summary"] });
      qc.invalidateQueries({ queryKey: ["pregnancies"] });
    },
  });

  const initials = (user?.name ?? "M")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarFallback className="bg-hero text-xl font-bold text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold">{user?.name}</h1>
            <p className="text-muted-foreground">
              {user?.role === "health_worker" ? t("worker") : t("mother")} · {user?.email}
            </p>
          </div>
        </div>
        <Card title={t("settings")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pf-name">{t("fullName")}</Label>
              <Input
                id="pf-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pf-phone">{t("phone")}</Label>
              <Input
                id="pf-phone"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSaved(false);
                }}
                placeholder="+251"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("language")}</Label>
            <Select value={lang} onValueChange={(v) => setLang(v as Lang)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGS.map((l) => (
                  <SelectItem key={l.code} value={l.code}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="dark">{t("darkMode")}</Label>
            <Switch id="dark" checked={dark} onCheckedChange={setDark} />
          </div>
          {saveAccount.isError && (
            <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
              {saveAccount.error instanceof Error ? saveAccount.error.message : "Failed"}
            </p>
          )}
          <div className="flex items-center gap-3">
            <Button
              className="rounded-xl"
              disabled={saveAccount.isPending || (name ?? "").trim().length < 2}
              onClick={() => saveAccount.mutate()}
            >
              {t("save")}
            </Button>
            {saved && !saveAccount.isPending && (
              <span className="text-sm font-medium text-teal">✓</span>
            )}
          </div>
        </Card>
        <Card title={t("pregnancy")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lmp">{t("lmp")}</Label>
              <Input id="lmp" type="date" value={lmp} onChange={(e) => setLmp(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="due">{t("dueDate")}</Label>
              <Input id="due" type="date" value={due} readOnly />
            </div>
          </div>
          {p && (
            <p className="text-sm text-muted-foreground">
              {t("week")} {p.week} ·{" "}
              {p.daysToDue > 0 ? `${p.daysToDue} ${t("daysToDue")}` : "past due"}
            </p>
          )}
          {save.isError && (
            <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
              {save.error instanceof Error ? save.error.message : "Failed"}
            </p>
          )}
          <Button
            className="rounded-xl"
            disabled={!lmp || save.isPending}
            onClick={() => save.mutate()}
          >
            {t("save")}
          </Button>
        </Card>
        <Card title={t("privacy")}>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="share">{t("shareData")}</Label>
            <Switch id="share" defaultChecked />
          </div>
        </Card>
        <div className="flex flex-wrap justify-end">
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={async () => {
              await logout();
              navigate({ to: "/login" });
            }}
          >
            <LogOut className="size-4" />
            {t("logout")}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
