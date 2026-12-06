"use client";

import { Info, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/i18n/LanguageContext";

export type IllustrativeBadgeVariant = "synthetic" | "illustrative";

export interface IllustrativeBadgeProps {
  readonly variant?: IllustrativeBadgeVariant;
  readonly label?: string;
  readonly className?: string;
}

const DEFAULT_LABELS: Record<IllustrativeBadgeVariant, string> = {
  synthetic: "Demo / Synthetic Data",
  illustrative: "Illustrative Estimate",
};

export function IllustrativeBadge({
  variant = "synthetic",
  label,
  className,
}: IllustrativeBadgeProps) {
  const { tr } = useLanguage();
  const Icon = variant === "illustrative" ? Sparkles : Info;
  const text = tr(label ?? DEFAULT_LABELS[variant]);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
        variant === "illustrative"
          ? "border-violet-200 bg-violet-50 text-violet-700"
          : "border-sky-200 bg-sky-50 text-sky-700",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
