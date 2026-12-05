import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, UserRound } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/app/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth/auth-context";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — Mama's Line" },
      {
        name: "description",
        content: "Sign in to Mama's Line for pregnancy tracking, ANC reminders and nearby care.",
      },
      { property: "og:title", content: "Welcome back — Mama's Line" },
      {
        property: "og:description",
        content:
          "Your personal space for maternal and antenatal care in English, Amharic and Afaan Oromo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const { t, lang } = useI18n();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const doLogin = async (e: string, p: string) => {
    setBusy(true);
    setError(null);
    try {
      await login(e, p);
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("loginFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
          {t("welcomeBack")}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
          {t("login")}
        </h1>
        <p className="mt-3 leading-7 text-muted-foreground">{t("loginDescription")}</p>
      </div>
      <form
        className="mt-8 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void doLogin(email, password);
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="email" className="font-semibold">
            {t("email")}
          </Label>
          <Input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-12 rounded-xl bg-background px-4"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="pw" className="font-semibold">
              {t("password")}
            </Label>
            <span className="text-xs font-medium text-muted-foreground">{t("keepPrivate")}</span>
          </div>
          <Input
            id="pw"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 rounded-xl bg-background px-4"
          />
        </div>
        {error && (
          <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={busy}
          className="h-12 w-full rounded-xl text-base shadow-soft"
        >
          {t("login")}
          <ArrowRight />
        </Button>
      </form>
      <div className="mt-8">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("demo")}
          </p>
          <span className="h-px flex-1 bg-border" />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void doLogin("demo@mamasline.et", "demo1234")}
          className="mt-4 flex w-full flex-col items-center gap-2 rounded-2xl border bg-card p-3 text-center text-xs font-semibold transition hover:-translate-y-0.5 hover:border-primary hover:shadow-soft"
        >
          <UserRound className="size-5 text-primary" />
          {lang === "en"
            ? "Demo mother (demo@mamasline.et)"
            : lang === "am"
              ? "የሙከራ እናት (demo@mamasline.et)"
              : "Haadha yaalii (demo@mamasline.et)"}
        </button>
      </div>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t("noAccount")}{" "}
        <Link to="/register" className="font-bold text-primary hover:underline">
          {t("register")}
        </Link>
      </p>
    </AuthLayout>
  );
}
