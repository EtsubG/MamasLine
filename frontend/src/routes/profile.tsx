import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app/app-shell";
import { useDarkMode } from "@/components/app/top-controls";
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
  component: Profile,
});

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Profile() {
  const { t, lang, setLang } = useI18n();
  const [dark, setDark] = useDarkMode();
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarFallback className="bg-hero text-xl font-bold text-primary-foreground">
              ST
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold">Selam Tesfaye</h1>
            <p className="text-muted-foreground">{t("mother")} · selam@example.com</p>
          </div>
        </div>
        <Card title={t("settings")}>
          <div className="grid gap-4 sm:grid-cols-2">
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
            <div className="space-y-2">
              <Label>{t("notifLang")}</Label>
              <Select defaultValue="am">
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
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="dark">{t("darkMode")}</Label>
            <Switch id="dark" checked={dark} onCheckedChange={setDark} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="em">{t("emailAlerts")}</Label>
            <Switch id="em" defaultChecked />
          </div>
        </Card>
        <Card title={t("pregnancy")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lmp">{t("lmp")}</Label>
              <Input id="lmp" type="date" defaultValue="2026-06-17" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="due">{t("dueDate")}</Label>
              <Input id="due" type="date" defaultValue="2027-03-24" />
            </div>
          </div>
        </Card>
        <Card title={t("privacy")}>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="share">{t("shareData")}</Label>
            <Switch id="share" defaultChecked />
          </div>
        </Card>
        <div className="flex flex-wrap justify-between gap-3">
          <Button variant="outline" asChild className="rounded-xl">
            <Link to="/login">
              <LogOut className="size-4" />
              {t("logout")}
            </Link>
          </Button>
          <Button className="rounded-xl">{t("save")}</Button>
        </div>
      </div>
    </AppShell>
  );
}
