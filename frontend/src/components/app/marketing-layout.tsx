import { Link } from "@tanstack/react-router";
import { ArrowUpRight, HeartHandshake, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { LangSelect, ThemeToggle } from "./top-controls";
import { Button } from "@/components/ui/button";
import { useI18n, type TKey } from "@/lib/i18n";

const links: { to: "/" | "/about"; key: TKey }[] = [
  { to: "/", key: "home" },
  { to: "/about", key: "aboutUs" },
];

export function MarketingLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-4 sm:px-8 lg:h-20 lg:flex-nowrap lg:py-0">
          <Link to="/" aria-label="Mama's Line home" className="shrink-0">
            <Logo compact />
          </Link>
          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full items-center justify-center gap-2 lg:order-none lg:w-auto"
          >
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: true }}
                className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-secondary text-primary" }}
              >
                {t(link.key)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LangSelect />
            <ThemeToggle />
            <Button asChild className="ml-1 hidden rounded-full px-5 sm:inline-flex">
              <Link to="/login">
                {t("login")}
                <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild size="icon" className="rounded-full sm:hidden">
              <Link to="/login" aria-label={t("login")}>
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_0.8fr_0.8fr] md:py-16">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{t("footerDescription")}</p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground">
              <HeartHandshake className="size-4 text-primary" />
              {t("tagline")}
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold">{t("quickLinks")}</h2>
            <div className="mt-4 flex flex-col items-start gap-3 text-sm text-muted-foreground">
              <Link to="/" className="transition-colors hover:text-primary">
                {t("home")}
              </Link>
              <Link to="/about" className="transition-colors hover:text-primary">
                {t("aboutUs")}
              </Link>
              <Link to="/login" className="transition-colors hover:text-primary">
                {t("login")}
              </Link>
              <Link to="/register" className="transition-colors hover:text-primary">
                {t("register")}
              </Link>
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold">{t("languagesAvailable")}</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              English
              <br />
              አማርኛ
              <br />
              Afaan Oromo
            </p>
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-primary">
              <Mail className="size-4" /> care@mamasline.et
            </p>
          </div>
        </div>
        <div className="border-t px-5 py-5 text-center text-xs text-muted-foreground">
          © 2026 Mama's Line · {t("madeWithCare")}
        </div>
      </footer>
    </div>
  );
}
