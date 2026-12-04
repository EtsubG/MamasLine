import { Link } from "@tanstack/react-router";
import { ArrowLeft, Bell, MapPin, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import heroImage from "@/assets/mamas-line-hero.png.asset.json";
import { Logo } from "./logo";
import { LangSelect, ThemeToggle } from "./top-controls";
import { useI18n } from "@/lib/i18n";

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link to="/" aria-label="Mama's Line home">
          <Logo />
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/"
            className="mr-1 hidden items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary sm:flex"
          >
            <ArrowLeft className="size-4" />
            {t("home")}
          </Link>
          <LangSelect />
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto grid max-w-7xl gap-8 px-5 pb-10 pt-3 sm:px-8 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pb-16">
        <section className="relative hidden overflow-hidden rounded-[2rem] bg-hero p-9 text-primary-foreground shadow-soft lg:block xl:p-12">
          <div className="absolute -right-24 -top-24 size-80 rounded-full border-[45px] border-primary-foreground/10" />
          <div className="absolute -bottom-28 -left-20 size-72 rounded-full border-[40px] border-primary-foreground/10" />
          <div className="relative">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary-foreground/75">
              {t("tagline")}
            </p>
            <h2 className="mt-4 max-w-md text-4xl font-extrabold leading-tight tracking-[-0.04em]">
              {t("authPanelTitle")}
            </h2>
            <p className="mt-4 max-w-md leading-7 text-primary-foreground/85">
              {t("authPanelDescription")}
            </p>
            <div className="mt-8 overflow-hidden rounded-3xl border border-primary-foreground/20 bg-card shadow-lift">
              <img
                src={heroImage.url}
                alt="Mama's Line maternal care illustration"
                className="w-full"
              />
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 text-xs font-semibold">
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4" />
                {t("privateByDesign")}
              </span>
              <span className="flex items-center gap-2">
                <Bell className="size-4" />
                {t("personalReminders")}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="size-4" />
                {t("localSupport")}
              </span>
            </div>
          </div>
        </section>
        <section className="mx-auto w-full max-w-md rounded-[2rem] border bg-card p-6 shadow-sm sm:p-9 lg:mx-0 lg:max-w-lg">
          {children}
        </section>
      </main>
    </div>
  );
}
