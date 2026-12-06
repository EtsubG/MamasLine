import { createFileRoute } from "@tanstack/react-router";
import { Bot, Hourglass } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { RequireAuth } from "@/lib/auth/auth-context";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/advisor")({
  head: () => ({
    meta: [
      { title: "AI Advisor — Mama's Line" },
      { name: "description", content: "AI pregnancy advisor." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: () => (
    <RequireAuth>
      <Advisor />
    </RequireAuth>
  ),
});

function Advisor() {
  const { t } = useI18n();
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">{t("advisor")}</h1>
        <section className="mt-6 flex flex-col items-center gap-4 rounded-3xl border border-dashed bg-card p-10 text-center">
          <span className="grid size-16 place-items-center rounded-3xl bg-secondary text-primary">
            <Bot className="size-8" />
          </span>
          <p className="text-lg font-bold text-primary">{t("comingSoon")}</p>
          <p className="max-w-md text-sm leading-6 text-muted-foreground">
            {t("comingSoonAdvisor")}
          </p>
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-accent-foreground">
            <Hourglass className="size-4" />
            {t("comingSoon")}
          </span>
        </section>
      </div>
    </AppShell>
  );
}
