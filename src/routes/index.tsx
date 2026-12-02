import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Shield, Stethoscope, UserRound } from "lucide-react";
import { AuthLayout } from "@/components/app/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Log in — Mama's Line" },
      { name: "description", content: "Sign in to Mama's Line for pregnancy tracking, ANC reminders and nearby care." },
      { property: "og:title", content: "Mama's Line — No Mother Left Without Care" },
      { property: "og:description", content: "Maternal and antenatal care in English, Amharic and Afaan Oromo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const go = () => navigate({ to: "/dashboard" });
  return (
    <AuthLayout>
      <h2 className="text-3xl font-bold">{t("login")}</h2>
      <p className="mt-1 text-muted-foreground">{t("tagline")}</p>
      <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); go(); }}>
        <div className="space-y-2"><Label htmlFor="email">{t("email")}</Label><Input id="email" type="email" placeholder="you@example.com" className="h-11" /></div>
        <div className="space-y-2"><Label htmlFor="pw">{t("password")}</Label><Input id="pw" type="password" className="h-11" /></div>
        <Button type="submit" className="h-11 w-full rounded-xl">{t("login")}</Button>
      </form>
      <div className="mt-8">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("demo")}</p>
        <div className="grid grid-cols-3 gap-2">
          {[[UserRound, t("mother")], [Stethoscope, t("worker")], [Shield, t("admin")]].map(([I, l], i) => {
            const Icon = I as typeof Shield;
            return (
              <button key={i} type="button" onClick={go} className="flex flex-col items-center gap-2 rounded-xl border bg-card p-3 text-center text-xs font-medium transition hover:border-primary hover:shadow-soft">
                <Icon className="size-5 text-primary" />{l as string}
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t("noAccount")} <Link to="/register" className="font-semibold text-primary">{t("register")}</Link>
      </p>
    </AuthLayout>
  );
}
