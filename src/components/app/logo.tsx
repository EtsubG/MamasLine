import { HeartPulse } from "lucide-react";

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-bold text-foreground">
      <span className="grid size-9 place-items-center rounded-xl bg-hero text-primary-foreground shadow-soft">
        <HeartPulse className="size-5" />
      </span>
      <span className="text-lg tracking-tight">Mama's Line</span>
    </span>
  );
}
