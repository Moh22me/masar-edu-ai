"use client";

import { ArrowRight, Equal, Gauge, Layers, ShieldAlert, X } from "lucide-react";
import { RiskBadge } from "@/components/ui";
import type { StudentRiskItem } from "@/types/api";

export interface FormulaStripProps {
  readonly selectedStudent: StudentRiskItem | null;
}

export function FormulaStrip({ selectedStudent }: FormulaStripProps) {
  const probability = selectedStudent?.failure_probability ?? 30;
  const impact = selectedStudent?.impact_score ?? 95;
  const priority = selectedStudent?.priority_score ?? 86;

  return (
    <section aria-label="Priority score formula" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-masar-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-masar-primary" aria-hidden="true" />
          Live Formula Breakdown
        </p>
        {selectedStudent ? (
          <div className="flex flex-wrap items-center gap-2 text-xs text-masar-muted">
            <span>
              Inspecting:{" "}
              <strong className="font-semibold text-masar-text">
                {selectedStudent.student_name}
              </strong>{" "}
              · {selectedStudent.course_code} ({selectedStudent.course_name})
            </span>
            <RiskBadge level={selectedStudent.risk_level} size="sm" />
          </div>
        ) : null}
      </div>

      <div className="ink-shell grid gap-4 p-5 sm:p-6 lg:grid-cols-[1fr_auto_1fr_auto_1.1fr] lg:items-stretch">
        {/* Failure probability */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate-300">
              Failure Probability
            </span>
            <Gauge className="h-4 w-4 text-teal-300" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading text-4xl font-bold leading-none text-white">
              {probability}%
            </span>
            <span className="text-[11px] text-slate-400">ML risk estimate</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Predicted from LMS activity, lab scores, and assessment trends.
          </p>
        </div>

        {/* Multiply */}
        <div className="flex items-center justify-center" aria-hidden="true">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-teal-300/30 bg-teal-400/10 text-teal-300">
            <X className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Academic impact */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate-300">
              Academic Impact
            </span>
            <Layers className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading text-4xl font-bold leading-none text-white">{impact}</span>
            <span className="text-[11px] text-slate-400">/ 100 graph weight</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedStudent?.is_once_a_year ? (
              <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                Once-a-Year Course
              </span>
            ) : (
              <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
                Offered Every Term
              </span>
            )}
            {selectedStudent?.is_final_year ? (
              <span className="rounded-full border border-teal-300/30 bg-teal-400/10 px-2 py-0.5 text-[10px] font-semibold text-teal-200">
                Final-Year Multiplier
              </span>
            ) : null}
          </div>
        </div>

        {/* Equals */}
        <div className="flex items-center justify-center" aria-hidden="true">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 text-cyan-300">
            <Equal className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Priority score */}
        <div className="relative flex flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-teal-300/30 bg-gradient-to-br from-teal-400/20 via-cyan-400/10 to-transparent p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-teal-200">
              Priority Score
            </span>
            <ShieldAlert className="h-4 w-4 text-teal-200" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading text-4xl font-bold leading-none text-white">
              {priority}
            </span>
            <span className="text-[11px] text-teal-200/80">/ 100 urgency</span>
            <ArrowRight className="ms-auto h-4 w-4 text-teal-200/70 rtl:rotate-180" aria-hidden="true" />
          </div>
          <p className="text-[11px] leading-relaxed text-slate-300">
            {selectedStudent?.why_it_matters ??
              "Determines advisor outreach order across the faculty cohort."}
          </p>
        </div>
      </div>
    </section>
  );
}
