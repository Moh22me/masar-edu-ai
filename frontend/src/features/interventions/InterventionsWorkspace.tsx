"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  History,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { DataStateWrapper, GlassCard, RiskBadge } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthContext";
import { canApproveInterventions } from "@/features/auth/rbac";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/cn";
import {
  approveIntervention,
  checkInterventionFollowUp,
  getInterventions,
  rejectIntervention,
} from "@/services/endpoints/interventionsService";
import type {
  InterventionCase,
  InterventionStatus,
  InterventionUrgency,
} from "@/types/api";
import { AuditTrailDrawer } from "./AuditTrailDrawer";
import { RejectReasonModal } from "./RejectReasonModal";

type StatusFilter = "all" | InterventionStatus;

const STATUS_TABS: readonly { readonly value: StatusFilter; readonly label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "done", label: "Done" },
  { value: "rejected", label: "Rejected" },
];

const URGENCY_CONFIG: Record<
  InterventionUrgency,
  { readonly label: string; readonly className: string }
> = {
  immediate_48h: {
    label: "Immediate < 48h",
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
  within_1_week: {
    label: "Within 1 Week",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  monitor: {
    label: "Monitor",
    className: "border-sky-200 bg-sky-50 text-sky-700",
  },
};

const STATUS_BADGE_STYLES: Record<InterventionStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-sky-200 bg-sky-50 text-sky-700",
  done: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
};

export function InterventionsWorkspace() {
  const { tr } = useLanguage();
  const { user } = useAuth();
  const { t } = useLanguage();
  const isAdvisor = canApproveInterventions(user?.role);

  const [cases, setCases] = useState<readonly InterventionCase[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [busyCaseId, setBusyCaseId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<InterventionCase | null>(null);
  const [auditTarget, setAuditTarget] = useState<InterventionCase | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    getInterventions()
      .then((data) => {
        if (cancelled) return;
        setCases(data);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load intervention cases.");
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const countsByStatus = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: cases.length,
      pending: 0,
      approved: 0,
      done: 0,
      rejected: 0,
    };
    cases.forEach((item) => {
      counts[item.status] += 1;
    });
    return counts;
  }, [cases]);

  const filteredCases = useMemo(() => {
    if (statusFilter === "all") {
      return cases;
    }
    return cases.filter((item) => item.status === statusFilter);
  }, [cases, statusFilter]);

  const replaceCase = (updated: InterventionCase) => {
    setCases((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setAuditTarget((prev) => (prev?.id === updated.id ? updated : prev));
  };

  const handleApprove = async (item: InterventionCase) => {
    if (!isAdvisor) return;
    setBusyCaseId(item.id);
    setFeedbackBanner(null);
    try {
      const result = await approveIntervention(
        item.id,
        { advisor_note: "Approved via Smart Intervention Workspace." },
        user?.full_name ?? "Academic Advisor",
      );
      replaceCase(result.intervention);
      setFeedbackBanner(
        `Approved intervention for ${tr(item.student_name)} (${item.course_code}). Audit entry recorded.`,
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to approve intervention.");
    } finally {
      setBusyCaseId(null);
    }
  };

  const handleConfirmReject = async (reason: string) => {
    if (!isAdvisor || !rejectTarget) return;
    setBusyCaseId(rejectTarget.id);
    setFeedbackBanner(null);
    try {
      const result = await rejectIntervention(
        rejectTarget.id,
        { reason },
        user?.full_name ?? "Academic Advisor",
      );
      replaceCase(result.intervention);
      setFeedbackBanner(
        `Rejected intervention for ${rejectTarget.student_name} with recorded reason. No message sent.`,
      );
      setRejectTarget(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to reject intervention.");
    } finally {
      setBusyCaseId(null);
    }
  };

  const handleCheckFollowUp = async (item: InterventionCase) => {
    if (!isAdvisor) return;
    setBusyCaseId(item.id);
    setFeedbackBanner(null);
    try {
      const result = await checkInterventionFollowUp(
        item.id,
        user?.full_name ?? "Academic Advisor",
      );
      replaceCase(result.intervention);
      setFeedbackBanner(
        `Follow-up completed for ${tr(item.student_name)}: Risk ${result.intervention.risk_before} → ${result.intervention.risk_after}.`,
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to run follow-up check.");
    } finally {
      setBusyCaseId(null);
    }
  };

  return (
    <section id="case-board" aria-label={tr("Interventions workspace")} className="scroll-mt-24 space-y-5">
      {/* Governance Lock Banner + Role Indicator */}
      <div className="flex flex-col gap-3 rounded-2xl border border-masar-primary/30 bg-masar-primary/10 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-start">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-masar-primary" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-masar-text">
            {t.interventions.lockBanner}
          </p>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
            isAdvisor
              ? "border-risk-low/35 bg-risk-low/15 text-risk-low"
              : "border-masar-border bg-masar-card text-masar-muted",
          )}
        >
          {isAdvisor ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.interventions.advisorEnabled}</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.interventions.readOnlyView}</span>
            </>
          )}
        </span>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={tr("Filter interventions by status")}
          className="inline-flex flex-wrap gap-1 rounded-full border border-masar-border bg-masar-card-elevated p-1"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-[#111827] text-white shadow-xs"
                    : "text-masar-muted hover:bg-white/80 hover:text-masar-text",
                )}
              >
                <span>{tr(tab.label)}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    active
                      ? "bg-[#20D0C0]/25 text-[#20D0C0]"
                      : "bg-white text-masar-muted",
                  )}
                >
                  {countsByStatus[tab.value]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Feedback Banner */}
      {feedbackBanner ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-risk-low/35 bg-risk-low/10 px-4 py-2.5 text-xs font-medium text-risk-low"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedbackBanner}</span>
        </div>
      ) : null}

      {/* Cases Table */}
      <DataStateWrapper
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
        isEmpty={!isLoading && !error && filteredCases.length === 0}
        emptyTitle="No intervention cases in this status"
        emptyDescription="Switch tabs to view Pending, Approved, Done, or Rejected cases."
      >
        <GlassCard padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-start">
              <thead>
                <tr className="border-b border-masar-border bg-masar-bg/60 text-xs font-semibold uppercase tracking-wider text-masar-muted">
                  <th className="px-4 py-3.5 text-start">{tr("Student & Course")}</th>
                  <th className="px-4 py-3.5 text-start">{tr("Urgency & Priority")}</th>
                  <th className="px-4 py-3.5 text-start">{tr("Recommended Action")}</th>
                  <th className="px-4 py-3.5 text-start">{tr("Status & Risk Delta")}</th>
                  <th className="px-4 py-3.5 text-start">{tr("Decision & Audit")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-masar-border/70 text-sm">
                {filteredCases.map((item) => {
                  const urgency = URGENCY_CONFIG[item.urgency];
                  const isBusy = busyCaseId === item.id;
                  const lastAudit = item.audit_log[item.audit_log.length - 1];

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-masar-card-elevated/60"
                    >
                      {/* Student & Course */}
                      <td className="px-4 py-4 align-top">
                        <p className="font-medium text-masar-text">{tr(item.student_name)}</p>
                        <p className="mt-0.5 text-xs text-masar-muted">
                          {item.course_code} — {tr(item.course_name)}
                        </p>
                      </td>

                      {/* Urgency & Priority */}
                      <td className="px-4 py-4 align-top space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <RiskBadge level={item.risk_level} size="sm" />
                          <span className="font-heading text-xs font-bold text-masar-text">
                            {item.priority_score}/100
                          </span>
                        </div>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                            urgency.className,
                          )}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{tr(urgency.label)}</span>
                        </span>
                      </td>

                      {/* Recommended Action */}
                      <td className="max-w-xs px-4 py-4 align-top space-y-2">
                        <p className="text-xs leading-relaxed text-masar-text/95">
                          {tr(item.recommended_action)}
                        </p>
                        {item.status === "rejected" && item.rejection_reason ? (
                          <p className="rounded-lg border border-risk-high/30 bg-risk-high/10 px-2.5 py-1.5 text-[11px] text-risk-high">
                            <strong>{tr("Reason:")}</strong> {tr(item.rejection_reason)}
                          </p>
                        ) : null}
                      </td>

                      {/* Status & Before/After Risk Delta */}
                      <td className="px-4 py-4 align-top space-y-2">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                            STATUS_BADGE_STYLES[item.status],
                          )}
                        >
                          {tr(item.status)}
                        </span>

                        <div className="text-xs">
                          {item.risk_after !== null ? (
                            <span className="inline-flex items-center gap-1 font-heading font-semibold text-risk-low">
                              <span>{tr("Risk")} {item.risk_before}</span>
                              <ArrowRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
                              <span>{item.risk_after}</span>
                            </span>
                          ) : (
                            <span className="text-masar-muted">
                              {tr("Baseline Risk")} {item.risk_before}
                            </span>
                          )}
                        </div>

                        {lastAudit ? (
                          <p className="text-[11px] text-masar-muted">
                            {tr("By")} {tr(lastAudit.actor_name)}
                          </p>
                        ) : null}
                      </td>

                      {/* Actions & Audit */}
                      <td className="px-4 py-4 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          {isAdvisor && item.status === "pending" ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleApprove(item)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-masar-primary/45 bg-masar-primary/15 px-3 py-1.5 text-xs font-semibold text-masar-primary transition-colors hover:bg-masar-primary/25 disabled:opacity-60"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isBusy ? tr("Saving...") : tr("Approve")}</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setRejectTarget(item)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-risk-high/40 bg-risk-high/10 px-3 py-1.5 text-xs font-semibold text-risk-high transition-colors hover:bg-risk-high/20 disabled:opacity-60"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{tr("Reject")}</span>
                              </button>
                            </>
                          ) : null}

                          {isAdvisor && item.status === "approved" ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleCheckFollowUp(item)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-masar-cyan/40 bg-masar-cyan/15 px-3 py-1.5 text-xs font-semibold text-masar-cyan transition-colors hover:bg-masar-cyan/25 disabled:opacity-60"
                            >
                              <RefreshCw
                                className={cn("h-3.5 w-3.5", isBusy && "animate-spin")}
                                aria-hidden="true"
                              />
                              <span>{tr("Check Follow-up")}</span>
                            </button>
                          ) : null}

                          {!isAdvisor && item.status === "pending" ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-masar-border bg-masar-bg/70 px-2.5 py-1 text-[11px] text-masar-muted">
                              <AlertTriangle className="h-3 w-3 text-risk-medium" aria-hidden="true" />
                              <span>{tr("Awaiting Advisor")}</span>
                            </span>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => setAuditTarget(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-masar-border bg-masar-card px-3 py-1.5 text-xs font-medium text-masar-muted transition-colors hover:border-masar-primary/45 hover:text-masar-text"
                          >
                            <History className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{tr("Audit")} ({item.audit_log.length})</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </DataStateWrapper>

      {/* Mandatory Rejection Reason Modal */}
      <RejectReasonModal
        intervention={rejectTarget}
        isSubmitting={Boolean(rejectTarget && busyCaseId === rejectTarget.id)}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleConfirmReject}
      />

      {/* Audit Trail Drawer */}
      <AuditTrailDrawer intervention={auditTarget} onClose={() => setAuditTarget(null)} />
    </section>
  );
}
