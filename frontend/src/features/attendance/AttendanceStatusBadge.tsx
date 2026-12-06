"use client";

import { AlertCircle, CheckCircle2, XCircle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/i18n/LanguageContext";
import type { AttendanceStatus } from "@/types/api";

export interface AttendanceStatusBadgeProps {
  readonly status: AttendanceStatus;
  readonly className?: string;
}

const STATUS_STYLE_MAP: Record<
  AttendanceStatus,
  { readonly icon: LucideIcon; readonly className: string }
> = {
  Present: {
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  Provisional: {
    icon: AlertCircle,
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  Absent: {
    icon: XCircle,
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
};

export function AttendanceStatusBadge({
  status,
  className,
}: AttendanceStatusBadgeProps) {
  const { tr } = useLanguage();
  const config = STATUS_STYLE_MAP[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold leading-none whitespace-nowrap",
        config.className,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{tr(status)}</span>
    </span>
  );
}
