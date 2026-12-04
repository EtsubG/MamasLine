import { HeartPulse } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-bold text-foreground">
      <span className="grid size-9 place-items-center rounded-xl bg-hero text-primary-foreground shadow-soft">
        <HeartPulse className="size-5" />
      </span>
      <span
        className={compact ? "hidden text-lg tracking-tight sm:inline" : "text-lg tracking-tight"}
      >
        Mama's Line
      </span>
    </span>
  );
}
