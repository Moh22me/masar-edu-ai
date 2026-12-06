"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, X, XCircle } from "lucide-react";
import { GlassCard } from "@/components/ui";
import type { InterventionCase } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageContext";

export interface RejectReasonModalProps {
  readonly intervention: InterventionCase | null;
  readonly isSubmitting: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: (reason: string) => Promise<void>;
}

export function RejectReasonModal({
  intervention,
  isSubmitting,
  onCancel,
  onConfirm,
}: RejectReasonModalProps) {
  const { tr } = useLanguage();
  const [reason, setReason] = useState<string>("");
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!intervention) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setValidationError("A written rejection reason is required for the audit log.");
      return;
    }
    setValidationError(null);
    await onConfirm(trimmed);
    setReason("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-masar-ink/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Reject intervention for ${intervention.student_name}`}
    >
      <GlassCard padding="lg" className="w-full max-w-lg space-y-5 border-risk-high/35">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 text-start">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-risk-high/35 bg-risk-high/15 text-risk-high">
              <XCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-masar-text">{tr("Reject Recommended Intervention")}</h2>
              <p className="mt-0.5 text-xs text-masar-muted">
                {intervention.student_name} · {intervention.course_code} ({intervention.course_name})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={tr("Close modal")}
            className="rounded-xl border border-masar-border bg-masar-card p-1.5 text-masar-muted hover:text-masar-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-xl border border-masar-border/80 bg-masar-bg/70 p-3 text-xs text-masar-muted text-start">
          <strong className="text-masar-text">{tr("Proposed Action:")}</strong>{" "}
          {intervention.recommended_action}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-start">
            <label htmlFor="reject-reason" className="block text-xs font-medium text-masar-text">{tr("Written Rejection Reason")}<span className="text-risk-high">*</span>
            </label>
            <textarea
              id="reject-reason"
              rows={3}
              required
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={tr("Explain why this recommendation should not be sent (e.g., student already enrolled in peer tutoring)...")}
              className="w-full rounded-xl border border-masar-border bg-masar-bg/80 p-3 text-sm text-masar-text placeholder:text-masar-muted/60 focus:border-masar-primary focus:outline-none focus:ring-2 focus:ring-masar-primary/30"
            />
          </div>

          {validationError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-risk-high/35 bg-risk-high/10 p-3 text-xs text-risk-high"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-xl border border-masar-border bg-masar-card px-4 py-2 text-xs font-semibold text-masar-muted transition-colors hover:text-masar-text"
            >{tr("Cancel")}</button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-risk-high/50 bg-risk-high/20 px-4 py-2 text-xs font-semibold text-risk-high transition-colors hover:bg-risk-high/30 disabled:opacity-60"
            >
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSubmitting ? "Recording rejection..." : "Confirm Rejection"}</span>
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
