import { Languages, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";

export function LangSelect() {
  const { lang, setLang } = useI18n();
  return (
    <Select value={lang} onValueChange={(v) => setLang(v as Lang)}>
      <SelectTrigger aria-label="Language" className="h-9 w-auto gap-1.5 rounded-full bg-card">
        <Languages className="size-4 text-primary" />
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
  );
}

export function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(localStorage.getItem("ml-theme") === "dark");
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  const set = (v: boolean) => {
    setDark(v);
    localStorage.setItem("ml-theme", v ? "dark" : "light");
  };
  return [dark, set] as const;
}

export function ThemeToggle() {
  const [dark, setDark] = useDarkMode();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      className="rounded-full"
      onClick={() => setDark(!dark)}
    >
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
}
