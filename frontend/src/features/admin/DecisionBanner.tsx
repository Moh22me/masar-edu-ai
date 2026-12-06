"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { GlassCard, IllustrativeBadge } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";
import type { AdminSuggestedDecision } from "@/types/api";

export interface DecisionBannerProps {
  readonly decision: AdminSuggestedDecision;
}

const PLAN_CHECKLIST = [
  "Assign 2 senior Teaching Assistants to host focused CS 301 & CS 210 remediation labs.",
  "Coordinate with Academic Advisors to confirm outreach for all unreviewed high-impact cases.",
  "Re-evaluate Week 10 cohort priority scores to measure post-intervention stabilization.",
] as const;

export function DecisionBanner({ decision }: DecisionBannerProps) {
  const { tr } = useLanguage();
  const { t } = useLanguage();
  const [isPlanOpen, setIsPlanOpen] = useState<boolean>(false);

  return (
    <GlassCard
      padding="lg"
      className="space-y-4 border-masar-primary/35 bg-gradient-to-br from-masar-primary/15 via-masar-card/90 to-masar-cyan/10"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2.5 text-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-masar-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tr("Suggested Faculty Decision")}</span>
            </span>
            <IllustrativeBadge
              variant="illustrative"
              label={t.admin.illustrativeLabel}
            />
          </div>

          <h3 className="font-heading text-xl font-bold text-masar-text">{tr(decision.title)}</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-masar-muted">
            {tr(decision.description)}
          </p>
          <p className="text-xs font-medium text-masar-cyan">{tr(decision.expected_impact_note)}</p>
        </div>

        <button
          type="button"
          onClick={() => setIsPlanOpen((prev) => !prev)}
          aria-expanded={isPlanOpen}
          className="teal-gradient-bg inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-masar-primary"
        >
          <span>{isPlanOpen ? t.admin.hidePlan : t.admin.reviewPlan}</span>
          {isPlanOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {isPlanOpen ? (
        <div className="space-y-2.5 rounded-xl border border-masar-border bg-masar-bg/80 p-4 text-start">
          <p className="text-xs font-semibold uppercase tracking-wider text-masar-primary">{tr("Recommended Implementation Steps (For Dean / Department Chair Approval)")}</p>
          <ul className="space-y-2 text-xs text-masar-text">
            {PLAN_CHECKLIST.map((step) => (
              <li key={step} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-masar-primary"
                  aria-hidden="true"
                />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </GlassCard>
  );
}
