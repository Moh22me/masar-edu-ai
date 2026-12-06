"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  Printer,
  Shield,
  Users,
} from "lucide-react";
import {
  DataStateWrapper,
  GlassCard,
  IllustrativeBadge,
  RiskBadge,
  StatCard,
} from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";
import { getUniversitySummary } from "@/services/endpoints/adminService";
import type { AdminSummaryResponse } from "@/types/api";
import { AdminChartsGrid } from "./AdminChartsGrid";
import { DecisionBanner } from "./DecisionBanner";

interface AdminFetchState {
  readonly requestKey: string;
  readonly data: AdminSummaryResponse | null;
  readonly error: string | null;
}

function downloadSummaryCsv(summary: AdminSummaryResponse): void {
  const lines: string[] = [
    `Masar EDU AI - Faculty Summary Report (${summary.term})`,
    "Note: Synthetic / Illustrative Demo Data",
    "",
    "Metric,Value",
    `Active Students,${summary.kpis.active_students}`,
    `High-Risk Cases,${summary.kpis.high_risk_count} (${summary.kpis.high_risk_percentage}%)`,
    `Interventions Done,${summary.kpis.interventions_done_percentage}%`,
    `Unreviewed Cases,${summary.kpis.unreviewed_cases_count}`,
    "",
    "Masked Cohort ID,Cohort,Department,Course,Priority Score,Risk Level,Impact Reason,Recommended Decision",
    ...summary.high_impact_students.map(
      (row) =>
        `"${row.masked_id}","${row.cohort_label}","${row.department}","${row.course_code}",${row.priority_score},"${row.risk_level}","${row.impact_reason.replace(/"/g, '""')}","${row.recommended_decision.replace(/"/g, '""')}"`,
    ),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `masar-faculty-summary-${summary.term.toLowerCase().replace(/\s+/g, "-")}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function AdminDashboardWorkspace() {
  const { tr } = useLanguage();
  const { t } = useLanguage();
  const [selectedTerm, setSelectedTerm] = useState<string>("Fall 2026");
  const [reloadTick, setReloadTick] = useState<number>(0);
  const [state, setState] = useState<AdminFetchState>({
    requestKey: "",
    data: null,
    error: null,
  });

  const currentKey = `${selectedTerm}:${reloadTick}`;

  const handleRetry = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    getUniversitySummary(selectedTerm)
      .then((response) => {
        if (cancelled) return;
        setState({ requestKey: currentKey, data: response, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({
          requestKey: currentKey,
          data: null,
          error:
            err instanceof Error
              ? err.message
              : "Failed to load faculty summary dashboard.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTerm, currentKey]);

  const isLoading = state.requestKey !== currentKey;
  const summary = state.requestKey === currentKey ? state.data : null;
  const error = state.requestKey === currentKey ? state.error : null;

  const availableTerms = summary?.available_terms ?? ["Fall 2026", "Spring 2026"];

  return (
    <div className="space-y-8">
      {/* Term Filter + Export Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-masar-border bg-masar-card/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="admin-term-filter"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-masar-muted"
          >
            <Calendar className="h-4 w-4 text-masar-primary" aria-hidden="true" />
            <span>{t.admin.termLabel}</span>
          </label>
          <select
            id="admin-term-filter"
            value={selectedTerm}
            onChange={(e) => setSelectedTerm(e.target.value)}
            className="rounded-xl border border-masar-border bg-masar-bg px-3.5 py-2 text-sm font-medium text-masar-text focus:border-masar-primary focus:outline-none focus:ring-2 focus:ring-masar-primary/30"
          >
            {availableTerms.map((term) => (
              <option key={term} value={term}>
                {tr(term)}
              </option>
            ))}
          </select>
          <IllustrativeBadge variant="synthetic" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!summary}
            onClick={() => {
              if (summary) downloadSummaryCsv(summary);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-masar-primary/40 bg-masar-primary/15 px-3.5 py-2 text-xs font-semibold text-masar-primary transition-colors hover:bg-masar-primary/25 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.admin.exportCsv}</span>
          </button>

          <button
            type="button"
            disabled={!summary}
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-masar-border bg-masar-card px-3.5 py-2 text-xs font-semibold text-masar-text transition-colors hover:border-masar-primary/45 disabled:opacity-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.admin.printPdf}</span>
          </button>
        </div>
      </div>

      {/* Main Dashboard Data */}
      <DataStateWrapper
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
        isEmpty={!isLoading && !error && !summary}
        emptyTitle="No summary data for this term"
        emptyDescription="Select another academic term to inspect faculty risk metrics."
      >
        {summary ? (
          <div className="space-y-8">
            {/* 4 KPI Cards */}
            <section
              aria-label={tr("Faculty KPI overview")}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <StatCard
                label={t.admin.kpiActive}
                value={summary.kpis.active_students.toLocaleString()}
                sublabel={`Enrolled across 4 departments · ${summary.term}`}
                delta={{ value: "Faculty-Wide", tone: "neutral" }}
                icon={<Users className="h-5 w-5" />}
                accent="indigo"
              />
              <StatCard
                label={t.admin.kpiHighRisk}
                value={summary.kpis.high_risk_count}
                sublabel="Priority score >= 75 requiring proactive support"
                delta={{
                  value: `${summary.kpis.high_risk_percentage}% of cohort`,
                  tone: "negative",
                }}
                icon={<AlertTriangle className="h-5 w-5" />}
                accent="rose"
              />
              <StatCard
                label={t.admin.kpiDone}
                value={`${summary.kpis.interventions_done_percentage}%`}
                sublabel="Advisor-approved actions with recorded follow-ups"
                delta={{ value: "Closed Loop", tone: "positive" }}
                icon={<CheckCircle2 className="h-5 w-5" />}
                accent="emerald"
              />
              <StatCard
                label={t.admin.kpiUnreviewed}
                value={summary.kpis.unreviewed_cases_count}
                sublabel="Pending advisor triage before outreach approval"
                delta={{
                  value:
                    summary.kpis.unreviewed_cases_count > 10
                      ? "Needs Triage"
                      : "On Track",
                  tone: summary.kpis.unreviewed_cases_count > 10 ? "negative" : "positive",
                }}
                icon={<ClipboardList className="h-5 w-5" />}
                accent="amber"
              />
            </section>

            {/* 3 Recharts Visualizations */}
            <AdminChartsGrid
              weeklyTrend={summary.weekly_risk_trend}
              departmentBreakdown={summary.department_risk_breakdown}
              topCourses={summary.top_struggling_courses}
            />

            {/* High-Impact Cohort Table (Privacy-Masked Identifiers) */}
            <section aria-label={tr("High-impact cohort table")} className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1 text-start">
                  <h2 className="font-heading text-xl font-bold text-masar-text">
                    {t.admin.cohortQueueTitle}
                  </h2>
                  <p className="text-xs text-masar-muted">{t.admin.cohortQueueSubtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-masar-border bg-masar-card px-3 py-1 text-xs text-masar-muted">
                  <Shield className="h-3.5 w-3.5 text-masar-primary" aria-hidden="true" />
                  <span>{t.admin.piiMasked}</span>
                </span>
              </div>

              <GlassCard padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] border-collapse text-start">
                    <thead>
                      <tr className="border-b border-masar-border bg-masar-bg/60 text-xs font-semibold uppercase tracking-wider text-masar-muted">
                        <th className="px-4 py-3.5 text-start">{tr("Cohort ID")}</th>
                        <th className="px-4 py-3.5 text-start">{tr("Dept & Course")}</th>
                        <th className="px-4 py-3.5 text-start">{tr("Priority & Level")}</th>
                        <th className="px-4 py-3.5 text-start">{tr("Academic Impact")}</th>
                        <th className="px-4 py-3.5 text-start">{tr("Suggested Decision")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-masar-border/70 text-sm">
                      {[...summary.high_impact_students]
                        .sort((a, b) => b.priority_score - a.priority_score)
                        .map((row) => (
                          <tr
                            key={row.masked_id}
                            className="transition-colors hover:bg-masar-card-elevated/60"
                          >
                            <td className="px-4 py-3.5 align-top">
                              <p className="font-heading text-sm font-semibold text-masar-text">
                                {row.masked_id}
                              </p>
                              <p className="text-xs text-masar-muted">{tr(row.cohort_label)}</p>
                            </td>
                            <td className="px-4 py-3.5 align-top">
                              <p className="font-medium text-masar-text">{row.course_code}</p>
                              <p className="text-xs text-masar-muted">{row.department}</p>
                            </td>
                            <td className="px-4 py-3.5 align-top">
                              <div className="flex items-center gap-2">
                                <span className="font-heading text-sm font-bold text-masar-primary">
                                  {row.priority_score}/100
                                </span>
                                <RiskBadge level={row.risk_level} size="sm" />
                              </div>
                            </td>
                            <td className="max-w-xs px-4 py-3.5 align-top text-xs leading-relaxed text-masar-muted">
                              {tr(row.impact_reason)}
                            </td>
                            <td className="max-w-xs px-4 py-3.5 align-top text-xs font-medium leading-relaxed text-masar-text">
                              {tr(row.recommended_decision)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            </section>

            {/* Suggested Decision Callout Banner */}
            <DecisionBanner decision={summary.suggested_decision} />
          </div>
        ) : null}
      </DataStateWrapper>
    </div>
  );
}
