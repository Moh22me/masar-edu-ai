"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { GlassCard } from "./GlassCard";
import { useLanguage } from "@/i18n/LanguageContext";

export type StatDeltaTone = "positive" | "negative" | "neutral";
export type StatAccent = "teal" | "indigo" | "violet" | "amber" | "rose" | "emerald";

export interface StatDelta {
  readonly value: string;
  readonly tone?: StatDeltaTone;
}

export interface StatCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly sublabel?: string;
  readonly delta?: StatDelta;
  readonly icon?: ReactNode;
  readonly accent?: StatAccent;
  readonly className?: string;
}

const DELTA_TONE_STYLES: Record<StatDeltaTone, string> = {
  positive: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
  negative: "border-rose-200/80 bg-rose-50 text-rose-700",
  neutral: "border-masar-border bg-masar-card-elevated text-masar-muted",
};

const ACCENT_STYLES: Record<StatAccent, { tile: string; bar: string }> = {
  teal: {
    tile: "bg-gradient-to-br from-teal-50 to-cyan-50 text-teal-700 ring-teal-200/70",
    bar: "from-teal-500 to-cyan-400",
  },
  indigo: {
    tile: "bg-gradient-to-br from-indigo-50 to-sky-50 text-indigo-600 ring-indigo-200/70",
    bar: "from-indigo-500 to-sky-400",
  },
  violet: {
    tile: "bg-gradient-to-br from-violet-50 to-fuchsia-50 text-violet-600 ring-violet-200/70",
    bar: "from-violet-500 to-fuchsia-400",
  },
  amber: {
    tile: "bg-gradient-to-br from-amber-50 to-orange-50 text-amber-700 ring-amber-200/70",
    bar: "from-amber-500 to-orange-400",
  },
  rose: {
    tile: "bg-gradient-to-br from-rose-50 to-pink-50 text-rose-600 ring-rose-200/70",
    bar: "from-rose-500 to-pink-400",
  },
  emerald: {
    tile: "bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700 ring-emerald-200/70",
    bar: "from-emerald-500 to-teal-400",
  },
};

export function StatCard({
  label,
  value,
  sublabel,
  delta,
  icon,
  accent = "teal",
  className,
}: StatCardProps) {
  const { tr } = useLanguage();
  const tone: StatDeltaTone = delta?.tone ?? "neutral";
  const accentStyle = ACCENT_STYLES[accent];

  return (
    <GlassCard
      hoverable
      padding="md"
      className={cn("relative flex flex-col justify-between gap-4 overflow-hidden", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-80",
          accentStyle.bar,
        )}
      />

      <div className="flex items-start justify-between gap-3">
        <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-masar-muted text-start">
          {tr(label)}
        </span>
        {icon ? (
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1",
              accentStyle.tile,
            )}
            aria-hidden="true"
          >
            {icon}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-heading text-[1.9rem] font-bold leading-none tracking-tight text-masar-text">
          {value}
        </p>
        {delta ? (
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
              DELTA_TONE_STYLES[tone],
            )}
          >
            {tr(delta.value)}
          </span>
        ) : null}
      </div>

      {sublabel ? (
        <p className="text-xs leading-relaxed text-masar-muted text-start">{tr(sublabel)}</p>
      ) : null}
    </GlassCard>
  );
}
