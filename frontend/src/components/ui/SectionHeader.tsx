"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/i18n/LanguageContext";

export interface SectionHeaderProps {
  readonly eyebrow?: string;
  readonly title: string;
  readonly highlight?: string;
  readonly titleSuffix?: string;
  readonly subtitle?: string;
  readonly align?: "start" | "center";
  readonly as?: "h1" | "h2" | "h3";
  readonly actions?: ReactNode;
  readonly className?: string;
}

const HEADING_SIZE_MAP: Record<"h1" | "h2" | "h3", string> = {
  h1: "text-[2rem] leading-[1.1] sm:text-[2.6rem] lg:text-[3rem] font-bold",
  h2: "text-[1.65rem] leading-[1.15] sm:text-[2.05rem] font-bold",
  h3: "text-lg sm:text-xl font-semibold leading-snug",
};

export function SectionHeader({
  eyebrow,
  title,
  highlight,
  titleSuffix,
  subtitle,
  align = "start",
  as: Heading = "h1",
  actions,
  className,
}: SectionHeaderProps) {
  const { tr } = useLanguage();
  const isCentered = align === "center";

  return (
    <header
      className={cn(
        "flex flex-col gap-4",
        isCentered ? "items-center text-center" : "items-start text-start",
        className,
      )}
    >
      {eyebrow ? (
        <span className="chip">
          <span className="h-1.5 w-1.5 rounded-full bg-masar-primary" aria-hidden="true" />
          {tr(eyebrow)}
        </span>
      ) : null}

      <Heading className={cn("font-heading text-masar-text", HEADING_SIZE_MAP[Heading])}>
        {tr(title)}
        {highlight ? (
          <>
            {" "}
            <span className="teal-gradient-text">{tr(highlight)}</span>
          </>
        ) : null}
        {titleSuffix ? <> {tr(titleSuffix)}</> : null}
      </Heading>

      {subtitle ? (
        <p
          className={cn(
            "max-w-2xl text-[15px] leading-relaxed text-masar-muted sm:text-base",
            isCentered && "mx-auto",
          )}
        >
          {tr(subtitle)}
        </p>
      ) : null}

      {actions ? (
        <div
          className={cn(
            "mt-1 flex flex-wrap items-center gap-3",
            isCentered && "justify-center",
          )}
        >
          {actions}
        </div>
      ) : null}
    </header>
  );
}
