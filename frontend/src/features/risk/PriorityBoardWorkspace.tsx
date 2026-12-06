"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronRight,
  Info,
  Minus,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { DataStateWrapper, GlassCard, RiskBadge } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/cn";
import { getPriorityBoard } from "@/services/endpoints/riskService";
import type { RiskLevel, RiskTrend, StudentRiskItem } from "@/types/api";
import { FormulaStrip } from "./FormulaStrip";
import { ShapImpactDrawer } from "./ShapImpactDrawer";

type LevelFilter = "all" | RiskLevel;

const LEVEL_FILTERS: readonly { readonly value: LevelFilter; readonly label: string }[] = [
  { value: "all", label: "All" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

function TrendIndicator({ trend }: { readonly trend: RiskTrend }) {
  const { tr } = useLanguage();
  if (trend === "improving") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
        <TrendingDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{tr("Improving")}</span>
      </span>
    );
  }
  if (trend === "worsening") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
        <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{tr("Worsening")}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
      <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{tr("Stable")}</span>
    </span>
  );
}

export function PriorityBoardWorkspace() {
  const { t, tr } = useLanguage();
  const [rows, setRows] = useState<readonly StudentRiskItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [drawerStudent, setDrawerStudent] = useState<StudentRiskItem | null>(null);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    getPriorityBoard()
      .then((data) => {
        if (cancelled) return;
        setRows(data);
        if (data.length > 0) {
          setSelectedStudentId((prev) => prev ?? data[0].student_id);
        }
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load the Priority Board.");
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return rows.filter((item) => {
      if (levelFilter !== "all" && item.risk_level !== levelFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.student_name.toLowerCase().includes(query) ||
        item.course_code.toLowerCase().includes(query) ||
        item.course_name.toLowerCase().includes(query) ||
        item.department.toLowerCase().includes(query) ||
        item.why_it_matters.toLowerCase().includes(query)
      );
    });
  }, [rows, searchQuery, levelFilter]);

  const selectedStudent = useMemo(() => {
    return (
      rows.find((item) => item.student_id === selectedStudentId) ??
      filteredRows[0] ??
      rows[0] ??
      null
    );
  }, [rows, filteredRows, selectedStudentId]);

  const handleRowClick = (item: StudentRiskItem) => {
    setSelectedStudentId(item.student_id);
    setDrawerStudent(item);
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Priority Formula Strip */}
      <FormulaStrip selectedStudent={selectedStudent} />

      {/* Priority Board Section */}
      <section id="priority-board" aria-label={tr("Priority board")} className="scroll-mt-24 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1 text-start">
            <h2 className="font-heading text-xl font-bold text-masar-text">
              {t.risk.boardTitle}
            </h2>
            <p className="text-xs text-masar-muted">{t.risk.boardSubtitle}</p>
          </div>

          {/* Search & Risk Filter Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-masar-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.risk.searchPlaceholder}
                aria-label={t.risk.searchPlaceholder}
                className="w-full rounded-xl border border-masar-border bg-masar-card/80 py-2 ps-9 pe-3.5 text-sm text-masar-text placeholder:text-masar-muted/70 focus:border-masar-primary focus:outline-none focus:ring-2 focus:ring-masar-primary/30 sm:w-64"
              />
            </div>

            <div
              role="group"
              aria-label={tr("Filter by risk level")}
              className="inline-flex rounded-full border border-masar-border bg-masar-card-elevated p-1"
            >
              {LEVEL_FILTERS.map((filter) => {
                const active = levelFilter === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setLevelFilter(filter.value)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                      active
                        ? "bg-[#111827] text-white shadow-xs"
                        : "text-masar-muted hover:bg-white/80 hover:text-masar-text",
                    )}
                  >
                    {tr(filter.label)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Demo Proof Callout */}
        <div className="flex items-start gap-2.5 rounded-xl border border-masar-primary/25 bg-masar-primary/10 px-4 py-3 text-start">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-masar-primary" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-masar-text">
            <strong className="text-masar-primary">{tr("Impact-First Ranking Proof:")}</strong>{" "}
            <strong>{tr("Youssef El-Sayed")}</strong> (Final Year · <strong>30%</strong> fail chance in
            once-a-year <strong>CS 301</strong>) ranks at Priority <strong>86/100</strong>—above{" "}
            <strong>{tr("Mariam Hassan")}</strong> (<strong>60%</strong> fail chance in every-term{" "}
            <strong>MA 201</strong>, Priority <strong>64/100</strong>).
          </p>
        </div>

        {/* Priority Board Table */}
        <DataStateWrapper
          isLoading={isLoading}
          error={error}
          onRetry={handleRetry}
          isEmpty={!isLoading && !error && filteredRows.length === 0}
          emptyTitle={tr("No matching students found")}
          emptyDescription="Try clearing your search query or switching the risk level filter."
        >
          <GlassCard padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-start">
                <thead>
                  <tr className="border-b border-masar-border bg-masar-bg/60 text-xs font-semibold uppercase tracking-wider text-masar-muted">
                    <th className="px-4 py-3.5 text-start">{tr("Student")}</th>
                    <th className="px-4 py-3.5 text-start">{tr("Course")}</th>
                    <th className="px-4 py-3.5 text-start">{tr("Fail Chance")}</th>
                    <th className="px-4 py-3.5 text-start">{tr("Priority")}</th>
                    <th className="px-4 py-3.5 text-start">{tr("Level")}</th>
                    <th className="px-4 py-3.5 text-start">{tr("Trend")}</th>
                    <th className="px-4 py-3.5 text-start">{tr("Why It Matters")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-masar-border/70 text-sm">
                  {filteredRows.map((item) => {
                    const isSelected = selectedStudent?.student_id === item.student_id;

                    return (
                      <tr
                        key={`${item.student_id}-${item.course_id}`}
                        onClick={() => handleRowClick(item)}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleRowClick(item);
                          }
                        }}
                        className={cn(
                          "cursor-pointer border-s-4 border-s-transparent transition-colors hover:bg-masar-card-elevated/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-masar-primary",
                          isSelected && "border-s-masar-primary bg-teal-50/70",
                        )}
                      >
                        <td className="px-4 py-3.5 align-top">
                          <div className="font-medium text-masar-text">{tr(item.student_name)}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-masar-muted">
                            <span>Year {item.academic_year}</span>
                            {item.is_final_year ? (
                              <span className="rounded-full bg-masar-primary/15 px-2 py-0.5 text-[10px] font-semibold text-masar-primary">{tr("Final Year")}</span>
                            ) : null}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <div className="font-medium text-masar-text">{item.course_code}</div>
                          <div className="mt-0.5 text-xs text-masar-muted">{tr(item.course_name)}</div>
                          {item.is_once_a_year ? (
                            <span className="mt-1 inline-block rounded-full border border-risk-medium/30 bg-risk-medium/10 px-2 py-0.5 text-[10px] font-medium text-risk-medium">{tr("Once-a-Year")}</span>
                          ) : null}
                        </td>

                        <td className="px-4 py-3.5 align-top font-heading font-semibold text-masar-text">
                          {item.failure_probability}%
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-[#111827] transition-all"
                                style={{ width: `${item.priority_score}%` }}
                              />
                            </div>
                            <span className="font-heading text-xs font-bold text-masar-text">
                              {item.priority_score}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <RiskBadge level={item.risk_level} size="sm" />
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <TrendIndicator trend={item.trend} />
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <div className="flex items-start justify-between gap-2">
                            <p className="max-w-xs text-xs leading-relaxed text-masar-muted">
                              {tr(item.why_it_matters)}
                            </p>
                            <ChevronRight
                              className="mt-0.5 h-4 w-4 shrink-0 text-masar-primary rtl:rotate-180"
                              aria-hidden="true"
                            />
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

        {/* Mandatory Subtle Disclaimer */}
        <p className="flex items-center gap-2 text-xs text-masar-muted text-start">
          <Info className="h-3.5 w-3.5 shrink-0 text-masar-cyan" aria-hidden="true" />
          <span>{t.risk.assistiveDisclaimer}</span>
        </p>
      </section>

      {/* SHAP & Impact Details Drawer */}
      <ShapImpactDrawer
        student={drawerStudent}
        isOpen={Boolean(drawerStudent)}
        onClose={() => setDrawerStudent(null)}
      />
    </div>
  );
}
