"use client";

import { AlertCircle, AlertTriangle, CheckCircle2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/i18n/LanguageContext";

export type RiskLevel = "high" | "medium" | "low";

export interface RiskBadgeProps {
  readonly level: RiskLevel;
  readonly label?: string;
  readonly size?: "sm" | "md";
  readonly className?: string;
}

interface RiskConfig {
  readonly defaultLabel: string;
  readonly icon: LucideIcon;
  readonly badgeClass: string;
  readonly dotClass: string;
}

const RISK_CONFIG: Record<RiskLevel, RiskConfig> = {
  high: {
    defaultLabel: "High",
    icon: AlertTriangle,
    badgeClass: "border-rose-200/90 bg-rose-50 text-rose-700 ring-1 ring-rose-100",
    dotClass: "bg-rose-500",
  },
  medium: {
    defaultLabel: "Medium",
    icon: AlertCircle,
    badgeClass: "border-amber-200/90 bg-amber-50 text-amber-800 ring-1 ring-amber-100",
    dotClass: "bg-amber-500",
  },
  low: {
    defaultLabel: "Low",
    icon: CheckCircle2,
    badgeClass: "border-emerald-200/90 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    dotClass: "bg-emerald-500",
  },
};

export function RiskBadge({ level, label, size = "md", className }: RiskBadgeProps) {
  const { tr } = useLanguage();
  const config = RISK_CONFIG[level];
  const Icon = config.icon;
  const textLabel = tr(label ?? config.defaultLabel);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-semibold leading-none whitespace-nowrap",
        size === "sm" ? "gap-1.5 px-2.5 py-1 text-[11px]" : "gap-2 px-3 py-1.5 text-xs sm:text-[13px]",
        config.badgeClass,
        className,
      )}
      aria-label={`${tr("Risk level")}: ${textLabel}`}
    >
      <Icon
        className={cn("shrink-0", size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4")}
        aria-hidden="true"
      />
      <span>{textLabel}</span>
    </span>
  );
}
