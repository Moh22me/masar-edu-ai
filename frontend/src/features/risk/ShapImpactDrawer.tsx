"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  GitBranch,
  GraduationCap,
  Info,
  X,
} from "lucide-react";
import { DataStateWrapper, GlassCard, RiskBadge } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  getStudentImpact,
  getStudentInsights,
  getStudentRisk,
} from "@/services/endpoints/riskService";
import type { ImpactDetails, StudentInsights, StudentRiskItem } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageContext";

export interface ShapImpactDrawerProps {
  readonly student: StudentRiskItem | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

interface DrawerData {
  readonly risk: StudentRiskItem;
  readonly insights: StudentInsights;
  readonly impact: ImpactDetails;
}

interface DrawerState {
  readonly requestKey: string;
  readonly data: DrawerData | null;
  readonly error: string | null;
}

export function ShapImpactDrawer({ student, isOpen, onClose }: ShapImpactDrawerProps) {
  const { tr } = useLanguage();
  const [reloadTick, setReloadTick] = useState<number>(0);
  const [state, setState] = useState<DrawerState>({
    requestKey: "",
    data: null,
    error: null,
  });

  const currentKey =
    isOpen && student ? `${student.student_id}:${student.course_id}:${reloadTick}` : "";

  const handleRetry = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!isOpen || !student || !currentKey) {
      return;
    }

    let cancelled = false;

    Promise.all([
      getStudentRisk(student.student_id),
      getStudentInsights(student.student_id),
      getStudentImpact(student.student_id, student.course_id),
    ])
      .then(([risk, insights, impact]) => {
        if (cancelled) return;
        setState({ requestKey: currentKey, data: { risk, insights, impact }, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({
          requestKey: currentKey,
          data: null,
          error:
            err instanceof Error ? err.message : "Failed to load SHAP & impact details.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, student, currentKey]);

  const isLoading = Boolean(currentKey) && state.requestKey !== currentKey;
  const data = state.requestKey === currentKey ? state.data : null;
  const error = state.requestKey === currentKey ? state.error : null;

  if (!isOpen || !student) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-masar-ink/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`SHAP and impact details for ${tr(student.student_name)}`}
    >
      {/* Backdrop click to close */}
      <button
        type="button"
        aria-label={tr("Close details panel")}
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      {/* Drawer Panel */}
      <aside className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-s border-masar-border bg-masar-bg p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-masar-border pb-4">
          <div className="space-y-1 text-start">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-xl font-bold text-masar-text">
                {tr(student.student_name)}
              </h2>
              <RiskBadge level={student.risk_level} size="sm" />
            </div>
            <p className="text-xs text-masar-muted">
              {student.course_code} — {tr(student.course_name)} · {student.department} · Year{" "}
              {student.academic_year}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={tr("Close panel")}
            className="rounded-xl border border-masar-border bg-masar-card p-2 text-masar-muted transition-colors hover:border-masar-primary/50 hover:text-masar-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="mt-5 flex-1 space-y-5">
          <DataStateWrapper isLoading={isLoading} error={error} onRetry={handleRetry}>
            {data ? (
              <div className="space-y-5">
                {/* Summary Strip */}
                <div className="grid grid-cols-3 gap-3">
                  <GlassCard padding="sm" className="text-center">
                    <p className="text-[11px] text-masar-muted">{tr("Fail Chance")}</p>
                    <p className="mt-1 font-heading text-xl font-bold text-masar-text">
                      {data.risk.failure_probability}%
                    </p>
                  </GlassCard>
                  <GlassCard padding="sm" className="text-center">
                    <p className="text-[11px] text-masar-muted">{tr("Impact")}</p>
                    <p className="mt-1 font-heading text-xl font-bold text-masar-cyan">
                      {data.impact.impact_score}/100
                    </p>
                  </GlassCard>
                  <GlassCard padding="sm" className="border-masar-primary/35 bg-masar-primary/10 text-center">
                    <p className="text-[11px] text-masar-primary">{tr("Priority")}</p>
                    <p className="mt-1 font-heading text-xl font-bold text-masar-primary">
                      {data.risk.priority_score}/100
                    </p>
                  </GlassCard>
                </div>

                {/* Top 3 SHAP Reasons */}
                <GlassCard padding="md" className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-sm font-semibold text-masar-text">{tr("Top 3 SHAP Contributing Drivers")}</h3>
                    <span className="text-[11px] text-masar-muted">{tr("Behavioral signals only")}</span>
                  </div>

                  <div className="space-y-3">
                    {data.insights.top_shap_reasons.map((reason) => {
                      const increases = reason.impact_direction === "increases_risk";
                      const barWidth = Math.min(100, Math.round(Math.abs(reason.weight) * 200));

                      return (
                        <div
                          key={reason.feature}
                          className="space-y-1.5 rounded-xl border border-masar-border/80 bg-masar-bg/70 p-3 text-start"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-masar-text">
                              {reason.label}
                            </span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                                increases
                                  ? "bg-risk-high/15 text-risk-high"
                                  : "bg-risk-low/15 text-risk-low",
                              )}
                            >
                              {increases ? (
                                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{increases ? "Increases risk" : "Reduces risk"}</span>
                            </span>
                          </div>

                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-masar-border/70">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                increases ? "bg-risk-high" : "bg-risk-low",
                              )}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>

                          <p className="text-xs leading-relaxed text-masar-muted">
                            {reason.plain_explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </GlassCard>

                {/* Prerequisite Chain & Academic Impact */}
                <GlassCard padding="md" className="space-y-3.5">
                  <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-masar-primary" aria-hidden="true" />
                    <h3 className="font-heading text-sm font-semibold text-masar-text">{tr("Prerequisite Chain & Graduation Impact")}</h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {data.impact.is_once_a_year ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-risk-medium/35 bg-risk-medium/15 px-3 py-1 text-xs font-medium text-risk-medium">
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tr("Once-a-Year Offering")}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-masar-border bg-masar-bg/70 px-3 py-1 text-xs text-masar-muted">
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tr("Offered Every Semester")}</span>
                      </span>
                    )}

                    {data.impact.is_final_year_student ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-masar-primary/35 bg-masar-primary/15 px-3 py-1 text-xs font-medium text-masar-primary">
                        <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Final-Year Multiplier ({data.impact.final_year_multiplier}×)</span>
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs leading-relaxed text-masar-muted text-start">
                    {data.impact.summary}
                  </p>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-masar-text text-start">{tr("Courses blocked if failed:")}</p>
                    <div className="flex flex-wrap gap-2">
                      {data.impact.blocked_courses.map((course) => (
                        <span
                          key={course}
                          className="rounded-lg border border-masar-border bg-masar-bg/80 px-2.5 py-1 text-xs text-masar-cyan"
                        >
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-masar-border/80 pt-3 text-xs">
                    <span className="text-masar-muted">{tr("Estimated graduation delay")}</span>
                    <span className="font-semibold text-masar-text">
                      {data.impact.expected_delay_semesters === 0
                        ? "No delay (retake next term)"
                        : `${data.impact.expected_delay_semesters} semester${data.impact.expected_delay_semesters > 1 ? "s" : ""}`}
                    </span>
                  </div>
                </GlassCard>

                {/* Weekly Trend Snapshot */}
                <GlassCard padding="md" className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <h3 className="font-heading text-sm font-semibold text-masar-text">{tr("Recent Priority Trajectory")}</h3>
                    <span className="text-masar-muted">
                      CGPA {data.insights.current_gpa.toFixed(2)} ·{" "}
                      {data.insights.credits_remaining} cr remaining
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {data.insights.history.map((point) => (
                      <div
                        key={point.week}
                        className="rounded-xl border border-masar-border/80 bg-masar-bg/70 p-2.5 text-center"
                      >
                        <p className="text-[11px] font-medium text-masar-muted">{point.week}</p>
                        <p className="mt-0.5 font-heading text-sm font-bold text-masar-primary">
                          {point.priority_score}
                        </p>
                        <p className="text-[10px] text-masar-muted">{point.failure_probability}%</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Mandatory Ethical Disclaimer */}
                <div className="flex items-start gap-2.5 rounded-xl border border-masar-cyan/30 bg-masar-cyan/10 p-3.5 text-start">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-masar-cyan" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-masar-text">
                    <strong>{tr("Assistive Notice:")}</strong> Risk scores are assistive indicators, not
                    final academic decisions. Demographic attributes such as gender and nationality
                    are excluded from the model.
                  </p>
                </div>
              </div>
            ) : null}
          </DataStateWrapper>
        </div>
      </aside>
    </div>
  );
}
