"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/i18n/LanguageContext";

export type GlassCardPadding = "none" | "sm" | "md" | "lg";
export type GlassCardTone = "default" | "muted" | "ink";

export interface GlassCardProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly hoverable?: boolean;
  readonly padding?: GlassCardPadding;
  readonly tone?: GlassCardTone;
  readonly as?: "div" | "section" | "article";
}

const PADDING_STYLES: Record<GlassCardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

const TONE_STYLES: Record<GlassCardTone, string> = {
  default: "",
  muted: "bg-masar-card-elevated/50",
  ink: "ink-panel border-white/10 text-white",
};

export function GlassCard({
  children,
  className,
  hoverable = false,
  padding = "md",
  tone = "default",
  as: Component = "div",
}: GlassCardProps) {
  return (
    <Component
      className={cn(
        "glass-surface rounded-3xl text-start",
        PADDING_STYLES[padding],
        TONE_STYLES[tone],
        hoverable && "glass-surface-hover",
        className,
      )}
    >
      {children}
    </Component>
  );
}
