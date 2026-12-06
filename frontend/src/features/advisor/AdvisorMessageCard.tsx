"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  FileText,
  GitBranch,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { AdvisorChatResponse, AdvisorSource } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageContext";

export interface AdvisorMessageCardProps {
  readonly response: AdvisorChatResponse;
  readonly onFollowUpClick: (prompt: string) => void;
}

/** Safely renders **bold** segments without dangerouslySetInnerHTML. */
function FormattedAnswer({ text }: { readonly text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <p className="text-sm leading-relaxed text-masar-text text-start">
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={index} className="font-semibold text-masar-text">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </p>
  );
}

const FOLLOW_UP_CHIPS = [
  "Can I register with a GPA under 2.0?",
  "What are the prerequisites for AI?",
] as const;

export function AdvisorMessageCard({
  response,
  onFollowUpClick,
}: AdvisorMessageCardProps) {
  const { tr } = useLanguage();
  const [activeSource, setActiveSource] = useState<AdvisorSource | null>(null);

  return (
    <div className="space-y-3 rounded-2xl border border-masar-border bg-masar-card/90 p-4 text-start">
      {/* Smart Refusal Banner */}
      {response.refused ? (
        <div
          role="status"
          className="space-y-2 rounded-xl border border-risk-medium/40 bg-risk-medium/10 p-3.5"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-risk-medium">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{tr("Outside Approved University Bylaws — Escalation Recommended")}</span>
          </div>
          <FormattedAnswer text={tr(response.answer)} />
          {response.refusal_escalation ? (
            <p className="border-t border-risk-medium/25 pt-2 text-xs font-medium text-masar-text">
              Next Step: {response.refusal_escalation}
            </p>
          ) : null}
        </div>
      ) : (
        <FormattedAnswer text={tr(response.answer)} />
      )}

      {/* Impact Summary Card (for "What if I fail?" queries) */}
      {response.impact_summary ? (
        <div className="space-y-3 rounded-xl border border-masar-primary/35 bg-masar-primary/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-masar-primary" aria-hidden="true" />
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-masar-primary">
                Impact Summary · {response.impact_summary.course_code} (
                {response.impact_summary.course_name})
              </h4>
            </div>
            {response.impact_summary.is_once_a_year ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-risk-medium/40 bg-risk-medium/15 px-2.5 py-0.5 text-[11px] font-semibold text-risk-medium">
                <CalendarClock className="h-3 w-3" aria-hidden="true" />
                <span>{tr("Once-a-Year Course")}</span>
              </span>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 rounded-lg border border-masar-border/80 bg-masar-bg/75 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-risk-high">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tr("Blocked Prerequisite Courses")}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {response.impact_summary.blocked_courses.map((course) => (
                  <span
                    key={course}
                    className="rounded-md border border-masar-border bg-masar-card px-2 py-0.5 text-[11px] text-masar-text"
                  >
                    {course}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 rounded-lg border border-masar-border/80 bg-masar-bg/75 p-3">
              <p className="text-[11px] font-semibold text-masar-muted">{tr("Expected Graduation Delay")}</p>
              <p className="font-heading text-sm font-bold text-masar-text">
                {response.impact_summary.expected_graduation_delay}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-masar-text">{tr("Suggested Next-Term Registration Plan:")}</p>
            <ul className="space-y-1 text-xs text-masar-muted">
              {response.impact_summary.suggested_next_term_plan.map((step) => (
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
        </div>
      ) : null}

      {/* Mandatory Visible Source Citation Chips */}
      {!response.refused && response.sources.length > 0 ? (
        <div className="space-y-2 border-t border-masar-border/80 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-masar-muted">
              <BookOpen className="h-3 w-3 text-masar-cyan" aria-hidden="true" />
              <span>{tr("Sources:")}</span>
            </span>
            {response.sources.map((source) => {
              const isSelected =
                activeSource?.document_title === source.document_title &&
                activeSource?.page_number === source.page_number;

              return (
                <button
                  key={`${tr(source.document_title)}-${source.page_number}`}
                  type="button"
                  onClick={() => setActiveSource(isSelected ? null : source)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                    isSelected
                      ? "border-[#111827] bg-[#111827] text-white"
                      : "border-sky-200 bg-sky-50 text-sky-700 hover:border-masar-primary",
                  )}
                >
                  <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    {tr(source.document_title)} · {tr("Page")} {source.page_number}
                  </span>
                </button>
              );
            })}
          </div>

          {activeSource ? (
            <div className="rounded-xl border border-masar-cyan/25 bg-masar-bg/80 p-3 text-xs">
              <p className="font-semibold text-masar-text">
                {activeSource.document_title} — Page {activeSource.page_number}
                {activeSource.section ? ` (${activeSource.section})` : ""}
              </p>
              <p className="mt-1 italic leading-relaxed text-masar-muted">
                &ldquo;{activeSource.excerpt}&rdquo;
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Quick Follow-Up Action Chips */}
      {!response.refused ? (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {FOLLOW_UP_CHIPS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onFollowUpClick(prompt)}
              className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50/70 px-3 py-1 text-[11px] font-medium text-violet-700 transition-colors hover:border-violet-400 hover:bg-violet-100/70"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{tr(prompt)}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
