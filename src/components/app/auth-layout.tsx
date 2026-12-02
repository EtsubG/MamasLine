import { Baby, Bell, MapPin, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { LangSelect, ThemeToggle } from "./top-controls";
import { useI18n } from "@/lib/i18n";

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-hero p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-primary-foreground/10" />
        <div className="absolute -bottom-32 -left-20 size-80 rounded-full bg-primary-foreground/10" />
        <span className="relative flex items-center gap-2 text-lg font-bold">Mama's Line</span>
        <div className="relative max-w-md space-y-6">
          <h1 className="text-5xl font-extrabold leading-tight">{t("tagline")}</h1>
          <ul className="space-y-3 text-primary-foreground/90">
            {[
              [Baby, t("pregnancy")],
              [Bell, `${t("appointments")} · ${t("medications")}`],
              [MapPin, t("nearbyTitle")],
              [ShieldCheck, t("sos")],
            ].map(([Icon, label], i) => {
              const I = Icon as typeof Baby;
              return (
                <li key={i} className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-primary-foreground/15"><I className="size-5" /></span>
                  {label as string}
                </li>
              );
            })}
          </ul>
        </div>
        <p className="relative text-sm text-primary-foreground/70">English · አማርኛ · Afaan Oromo</p>
      </section>
      <section className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <span className="lg:invisible"><Logo /></span>
          <div className="flex items-center gap-2"><LangSelect /><ThemeToggle /></div>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
      </section>
    </div>
  );
}
