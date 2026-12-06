"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GlassCard } from "@/components/ui";
import type {
  CourseRiskPoint,
  DepartmentRiskPoint,
  WeeklyRiskPoint,
} from "@/types/api";
import { useLanguage } from "@/i18n/LanguageContext";

export interface AdminChartsGridProps {
  readonly weeklyTrend: readonly WeeklyRiskPoint[];
  readonly departmentBreakdown: readonly DepartmentRiskPoint[];
  readonly topCourses: readonly CourseRiskPoint[];
}

const TOOLTIP_CONTENT_STYLE = {
  backgroundColor: "var(--chart-tooltip-bg)",
  borderColor: "var(--chart-tooltip-border)",
  borderRadius: "16px",
  color: "var(--chart-tooltip-text)",
  fontSize: "12px",
  boxShadow: "0 12px 28px -6px rgba(17, 24, 39, 0.14)",
};

const TOOLTIP_LABEL_STYLE = {
  color: "var(--chart-axis)",
  fontWeight: 700,
  marginBottom: "4px",
};

export function AdminChartsGrid({
  weeklyTrend,
  departmentBreakdown,
  topCourses,
}: AdminChartsGridProps) {
  const { tr } = useLanguage();
  const courseChartData = topCourses.map((course) => ({
    ...course,
    label: `${course.course_code}`,
    // Defensive: the API has returned these as strings, which Recharts draws as no bar.
    high_risk_students: Number(course.high_risk_students) || 0,
  }));

  return (
    <section aria-label={tr("Faculty analytics visualizations")} className="grid gap-5 lg:grid-cols-12">
      {/* Chart 1: Weekly High-Risk Students Trend (Weeks 1-12) */}
      <GlassCard padding="md" className="space-y-4 lg:col-span-7">
        <div className="space-y-1 text-start">
          <h3 className="font-heading text-base font-semibold text-masar-text">{tr("Weekly High-Risk Students Trend")}</h3>
          <p className="text-xs text-masar-muted">{tr("High-risk and medium-risk trajectory across Weeks 1–12.")}</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={[...weeklyTrend]}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="masarHighRiskFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6B6B" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#FF6B6B" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="masarMediumRiskFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FFB547" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#FFB547" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="week"
                stroke="var(--chart-axis)"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "var(--chart-grid)" }}
              />
              <YAxis
                stroke="var(--chart-axis)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
              />
              <Legend wrapperStyle={{ fontSize: "12px", color: "var(--chart-axis)" }} />
              <Area
                type="monotone"
                dataKey="medium_risk"
                name={tr("Medium Risk")}
                stroke="#FFB547"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#masarMediumRiskFill)"
              />
              <Area
                type="monotone"
                dataKey="high_risk"
                name={tr("High Risk")}
                stroke="#FF6B6B"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#masarHighRiskFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Chart 2: Risk Distribution by Department */}
      <GlassCard padding="md" className="space-y-4 lg:col-span-5">
        <div className="space-y-1 text-start">
          <h3 className="font-heading text-base font-semibold text-masar-text">{tr("Risk Distribution by Department")}</h3>
          <p className="text-xs text-masar-muted">{tr("Stacked student risk profile across CS, IS, IT, and AI departments.")}</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...departmentBreakdown]}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="department"
                stroke="var(--chart-axis)"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "var(--chart-grid)" }}
              />
              <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
                cursor={{ fill: "rgba(32, 208, 192, 0.08)" }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", color: "var(--chart-axis)" }} />
              <Bar dataKey="high" name={tr("High")} stackId="dept" fill="#FF6B6B" radius={[0, 0, 0, 0]} />
              <Bar
                dataKey="medium"
                name={tr("Medium")}
                stackId="dept"
                fill="#FFB547"
                radius={[0, 0, 0, 0]}
              />
              <Bar dataKey="low" name={tr("Low")} stackId="dept" fill="#4ADE9B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Chart 3: Top 5 Struggling Courses (Horizontal BarChart) */}
      <GlassCard padding="md" className="space-y-4 lg:col-span-12">
        <div className="flex flex-wrap items-center justify-between gap-2 text-start">
          <div className="space-y-1">
            <h3 className="font-heading text-base font-semibold text-masar-text">{tr("Top 5 Struggling Courses by High-Risk Students")}</h3>
            <p className="text-xs text-masar-muted">{tr("Courses with the highest concentration of high-priority students this term.")}</p>
          </div>
          <span className="text-xs font-medium text-masar-cyan">{tr("Sorted by High-Risk Count")}</span>
        </div>

        <div className="space-y-3 pt-1">
          {courseChartData.map((course, index) => {
            const max = Math.max(...courseChartData.map((c) => c.high_risk_students), 1);
            const width = Math.max((course.high_risk_students / max) * 100, 2);
            return (
              <div key={`${course.label}-${index}`} className="grid grid-cols-[76px_1fr_44px] items-center gap-3">
                <span className="text-xs font-semibold text-masar-text">{course.label}</span>
                <div className="relative h-5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-600 to-cyan-400"
                    style={{ width: `${width}%` }}
                  />
                </div>
                <span className="text-end text-xs font-bold tabular-nums text-masar-muted">
                  {course.high_risk_students}
                </span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </section>
  );
}
