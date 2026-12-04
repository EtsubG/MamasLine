import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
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
  const navigate = useNavigate();
  return (
    <AuthLayout>
      <h1 className="text-3xl font-extrabold tracking-[-0.03em]">{t("register")}</h1>
      <p className="mt-3 leading-7 text-muted-foreground">{t("tagline")}</p>
      <form
        className="mt-8 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          navigate({ to: "/dashboard" });
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="name">{t("fullName")}</Label>
          <Input id="name" className="h-11" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">{t("email")}</Label>
            <Input id="email" type="email" className="h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">{t("phone")}</Label>
            <Input id="phone" type="tel" placeholder="+251" className="h-11" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw">{t("password")}</Label>
          <Input id="pw" type="password" className="h-11" />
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
          <RadioGroup defaultValue="mother" className="grid grid-cols-2 gap-2">
            {(["mother", "worker"] as const).map((r) => (
              <Label
                key={r}
                htmlFor={r}
                className="flex cursor-pointer items-center gap-2 rounded-xl border bg-card p-3 has-[:checked]:border-primary"
              >
                <RadioGroupItem id={r} value={r} />
                {t(r)}
              </Label>
            ))}
          </RadioGroup>
        </div>
        <Button type="submit" className="h-11 w-full rounded-xl">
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
