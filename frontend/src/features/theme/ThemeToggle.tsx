"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useLanguage } from "@/i18n/LanguageContext";

export function ThemeToggle({ className = "" }: { readonly className?: string }) {
  const { tr } = useLanguage();
  const { mode, toggleTheme } = useTheme();
  const isDark = mode === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? tr("Switch to light mode") : tr("Switch to dark mode")}
      title={isDark ? tr("Light mode") : tr("Dark mode")}
      aria-pressed={isDark}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-masar-border bg-masar-card text-masar-text transition-colors hover:border-masar-primary/50 hover:text-masar-primary ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}
