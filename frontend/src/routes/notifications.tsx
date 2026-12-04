import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CalendarDays, Pill } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { notifications, type Notif } from "@/lib/mock-data";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Mama's Line" },
      {
        name: "description",
        content: "ANC reminders, medication reminders and danger-sign alerts.",
      },
      { property: "og:title", content: "Notifications — Mama's Line" },
      {
        property: "og:description",
        content: "ANC reminders, medication reminders and danger-sign alerts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Notifications,
});

const style: Record<Notif["kind"], { icon: typeof Pill; cls: string }> = {
  anc: { icon: CalendarDays, cls: "bg-secondary text-primary" },
  med: { icon: Pill, cls: "bg-accent text-accent-foreground" },
  danger: { icon: AlertTriangle, cls: "bg-destructive/10 text-destructive" },
};

function Notifications() {
  const { t } = useI18n();
  const [items, setItems] = useState(notifications);
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">{t("notifications")}</h1>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => setItems(items.map((n) => ({ ...n, unread: false })))}
          >
            {t("markRead")}
          </Button>
        </div>
        <ul className="space-y-3">
          {items.map((n) => {
            const s = style[n.kind];
            return (
              <li
                key={n.id}
                className={`grid grid-cols-[auto_minmax(0,1fr)_auto] gap-4 rounded-2xl border p-4 ${n.unread ? "bg-card shadow-soft" : "bg-muted/50"}`}
              >
                <span className={`grid size-11 place-items-center rounded-xl ${s.cls}`}>
                  <s.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-sm text-muted-foreground">{n.body}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="whitespace-nowrap text-xs text-muted-foreground">{n.time}</span>
                  {n.unread && <span className="size-2.5 rounded-full bg-primary" />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </AppShell>
  );
}
