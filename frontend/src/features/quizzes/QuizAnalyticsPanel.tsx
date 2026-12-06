"use client";

import { AlertTriangle, Award, BarChart3, CheckCircle2, Users } from "lucide-react";
import { GlassCard, StatCard } from "@/components/ui";
import type { QuizAnalyticsResponse } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageContext";

export interface QuizAnalyticsPanelProps {
  readonly analytics: QuizAnalyticsResponse;
}

export function QuizAnalyticsPanel({ analytics }: QuizAnalyticsPanelProps) {
  const { tr } = useLanguage();
  const hardestTop = analytics.hardest_questions[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={tr("Students Submitted")}
          value={analytics.submission_count}
          sublabel={`${tr("Out of")} ${analytics.enrolled_count} ${tr("enrolled")}`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label={tr("Average Score")}
          value={`${analytics.average_percentage}%`}
          sublabel={`${analytics.average_score} ${tr("pts mean")}`}
          icon={<Award className="h-5 w-5" />}
        />
        <StatCard
          label={tr("Questions Analyzed")}
          value={analytics.question_performance.length}
          sublabel={`${analytics.quiz.course_code} · ${analytics.quiz.duration_minutes}m`}
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <StatCard
          label={tr("Hardest Question")}
          value={hardestTop ? `${hardestTop.accuracy_percentage}%` : "—"}
          sublabel={
            hardestTop
              ? `Q${hardestTop.order_index + 1} lowest accuracy`
              : "Awaiting submissions"
          }
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      {/* Hardest Questions & Question-Level Performance */}
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard padding="lg" className="lg:col-span-5 space-y-4">
          <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("Hardest Questions")}</h3>
          {analytics.hardest_questions.length === 0 ? (
            <p className="text-sm text-masar-muted">{tr("No questions available.")}</p>
          ) : (
            <div className="space-y-3">
              {analytics.hardest_questions.map((q) => (
                <div
                  key={q.question_id}
                  className="rounded-2xl border border-masar-border bg-masar-card-elevated p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-masar-text">
                      Q{q.order_index + 1}. {q.prompt}
                    </span>
                    <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {q.accuracy_percentage}%
                    </span>
                  </div>
                  <p className="text-xs text-masar-muted">
                    {q.correct_count} / {q.total_attempts} students answered correctly
                  </p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard padding="lg" className="lg:col-span-7 space-y-4">
          <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("Question-Level Performance")}</h3>
          {analytics.question_performance.length === 0 ? (
            <p className="text-sm text-masar-muted">{tr("No question performance data yet.")}</p>
          ) : (
            <div className="space-y-4">
              {analytics.question_performance.map((q) => (
                <div
                  key={q.question_id}
                  className="rounded-2xl border border-masar-border bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-masar-text">
                      Q{q.order_index + 1}. {q.prompt}
                    </p>
                    <span className="text-xs font-semibold text-masar-primary">
                      {q.accuracy_percentage}% accuracy ({q.points} pts)
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-masar-card-elevated">
                    <div
                      className="h-full rounded-full bg-masar-primary transition-all"
                      style={{ width: `${q.accuracy_percentage}%` }}
                    />
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt) => (
                      <div
                        key={opt.id}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                          opt.is_correct
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-masar-border bg-masar-card-elevated text-masar-text"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          {opt.is_correct ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : null}
                          <span className="truncate">{opt.text}</span>
                        </span>
                        <span className="ms-2 shrink-0 font-semibold">
                          {opt.selected_count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Student Results Table */}
      <GlassCard padding="lg" className="space-y-4">
        <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("Student Results")}</h3>
        {analytics.student_results.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-masar-border bg-masar-card-elevated px-4 py-6 text-center text-sm text-masar-muted">{tr("No student submissions recorded for this quiz yet.")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-start text-sm">
              <thead>
                <tr className="border-b border-masar-border text-xs uppercase tracking-wider text-masar-muted">
                  <th className="py-3 pe-4 font-semibold">{tr("Student")}</th>
                  <th className="py-3 pe-4 font-semibold">{tr("Score")}</th>
                  <th className="py-3 pe-4 font-semibold">{tr("Percentage")}</th>
                  <th className="py-3 font-semibold">{tr("Submitted At")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-masar-border/70">
                {analytics.student_results.map((row) => (
                  <tr key={row.submission_id}>
                    <td className="py-3 pe-4">
                      <p className="font-semibold text-masar-text">{tr(row.student_name)}</p>
                      <p className="text-xs text-masar-muted">{row.student_email}</p>
                    </td>
                    <td className="py-3 pe-4 font-semibold text-masar-text">
                      {row.score} / {row.max_score}
                    </td>
                    <td className="py-3 pe-4">
                      <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-masar-primary">
                        {row.percentage}%
                      </span>
                    </td>
                    <td className="py-3 text-xs text-masar-muted">
                      {new Date(row.submitted_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
