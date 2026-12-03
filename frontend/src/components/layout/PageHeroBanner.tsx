"use client";

import { ArrowDown } from "lucide-react";
import { SectionHeader } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

export type FeaturePageKey =
  | "login"
  | "risk"
  | "interventions"
  | "advisor"
  | "admin"
  | "attendance"
  | "quizzes";

export interface PageHeroBannerProps {
  readonly pageKey: FeaturePageKey;
  readonly ctaHref?: string;
}

/** Decorative pathway graphic — pure SVG so it reads correctly in both LTR and RTL. */
function HeroMotif() {
  return (
    <svg
      viewBox="0 0 260 160"
      className="pointer-events-none absolute -end-6 top-1/2 hidden h-[85%] w-auto -translate-y-1/2 opacity-90 lg:block"
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id="masar-hero-path" x1="0" y1="140" x2="240" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f9488" stopOpacity="0.15" />
          <stop offset="55%" stopColor="#14b8a6" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="masar-hero-fade" x1="0" y1="0" x2="0" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--hero-motif-fade, #ffffff)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--hero-motif-fade, #ffffff)" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${8 + i * 26} 150 C ${70 + i * 26} 96, ${104 + i * 22} 118, ${150 + i * 22} 60 S ${214 + i * 10} 34, ${244 + i * 4} 16`}
          stroke="url(#masar-hero-path)"
          strokeOpacity={0.18 + i * 0.12}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
      ))}
      <circle cx="200" cy="40" r="34" stroke="#14b8a6" strokeOpacity="0.22" strokeWidth="1.2" />
      <circle cx="200" cy="40" r="22" stroke="#22d3ee" strokeOpacity="0.28" strokeWidth="1.2" />
      <circle cx="200" cy="40" r="4.5" fill="#0f9488" />
      <circle cx="200" cy="40" r="10" stroke="#0f9488" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="0" y="120" width="260" height="40" fill="url(#masar-hero-fade)" />
    </svg>
  );
}

export function PageHeroBanner({ pageKey, ctaHref }: PageHeroBannerProps) {
  const { t } = useLanguage();

  const content = t[pageKey];
  const ctaLabel = "cta" in content ? content.cta : undefined;

  return (
    <section className="hero-shell animate-masar-fade relative px-6 py-7 sm:px-9 sm:py-9">
      <HeroMotif />
      <div className="relative max-w-3xl">
        <SectionHeader
          eyebrow={content.eyebrow}
          title={content.title}
          highlight={content.highlight}
          subtitle={content.subtitle}
          actions={
            ctaHref && ctaLabel ? (
              <a
                href={ctaHref}
                className="btn-ink inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                <span>{ctaLabel}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : undefined
          }
        />
      </div>
    </section>
  );
}
