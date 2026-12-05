import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Baby } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api";

export function AddPregnancy() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [mode, setMode] = useState<"lmp" | "due">("lmp");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      api("/api/pregnancies", {
        method: "POST",
        body: mode === "lmp" ? { lmpDate: date, notes } : { dueDate: date, notes },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["summary"] });
      qc.invalidateQueries({ queryKey: ["pregnancies"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["unread"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <section className="rounded-3xl border bg-card p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
          <Baby className="size-6" />
        </span>
        <h2 className="text-lg font-bold">{t("addPregnancy")}</h2>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{t("noPregnancyYet")}</p>
      <form
        className="mt-4 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          mutation.mutate();
        }}
      >
        <div className="flex gap-2">
          {(["lmp", "due"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${mode === m ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
            >
              {m === "lmp" ? t("lmpLabel") : t("orDue")}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pdate">{mode === "lmp" ? t("lmpLabel") : t("dueDate")}</Label>
            <Input
              id="pdate"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pnotes">{t("notes")}</Label>
            <Input
              id="pnotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. first pregnancy"
            />
          </div>
        </div>
        {error && (
          <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {t("addPregnancy")}
        </Button>
      </form>
    </section>
  );
}
