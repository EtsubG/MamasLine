import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/app/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";
import { useAuth } from "@/lib/auth/auth-context";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — Mama's Line" },
      { name: "description", content: "Join Mama's Line as an expectant mother or health worker." },
      { property: "og:title", content: "Create account — Mama's Line" },
      {
        property: "og:description",
        content: "Join Mama's Line as an expectant mother or health worker.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Register,
});

function Register() {
  const { t, lang, setLang } = useI18n();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"mother" | "health_worker">("mother");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <AuthLayout>
      <h1 className="text-3xl font-extrabold tracking-[-0.03em]">{t("register")}</h1>
      <p className="mt-3 leading-7 text-muted-foreground">{t("tagline")}</p>
      <form
        className="mt-8 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await register({
              name,
              email,
              password,
              phone: phone || undefined,
              role,
              language: lang,
            });
            navigate({ to: "/dashboard" });
          } catch (err) {
            setError(err instanceof Error ? err.message : t("registerFailed"));
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="name">{t("fullName")}</Label>
          <Input
            id="name"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">{t("phone")}</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+251"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-11"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw">{t("password")}</Label>
          <Input
            id="pw"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label>{t("prefLang")}</Label>
          <Select value={lang} onValueChange={(v) => setLang(v as Lang)}>
            <SelectTrigger className="h-11 w-full">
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
          <Label>{t("role")}</Label>
          <RadioGroup
            value={role}
            onValueChange={(v) => setRole(v as "mother" | "health_worker")}
            className="grid grid-cols-2 gap-2"
          >
            {(["mother", "worker"] as const).map((r) => (
              <Label
                key={r}
                htmlFor={r}
                className="flex cursor-pointer items-center gap-2 rounded-xl border bg-card p-3 has-[:checked]:border-primary"
              >
                <RadioGroupItem id={r} value={r} />
                {r === "mother" ? t("mother") : t("worker")}
              </Label>
            ))}
          </RadioGroup>
        </div>
        {error && (
          <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl">
          {t("register")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("haveAccount")}{" "}
        <Link to="/login" className="font-semibold text-primary">
          {t("login")}
        </Link>
      </p>
    </AuthLayout>
  );
}
