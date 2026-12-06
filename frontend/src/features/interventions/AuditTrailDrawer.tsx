"use client";

import { Clock, Lock, ShieldCheck, User, X } from "lucide-react";
import { GlassCard, RiskBadge } from "@/components/ui";
import type { AuditLogEntry, InterventionCase } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageContext";

export interface AuditTrailDrawerProps {
  readonly intervention: InterventionCase | null;
  readonly onClose: () => void;
}

const ACTION_LABELS: Record<AuditLogEntry["action"], string> = {
  created: "Case Created",
  approved: "Advisor Approved",
  rejected: "Advisor Rejected",
  follow_up_checked: "Follow-up Checked",
  marked_done: "Marked Done",
};

function formatAuditTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AuditTrailDrawer({ intervention, onClose }: AuditTrailDrawerProps) {
  const { tr } = useLanguage();
  if (!intervention) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-masar-ink/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Audit trail for ${intervention.student_name}`}
    >
      <button
        type="button"
        aria-label={tr("Close audit trail")}
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <aside className="relative flex h-full w-full max-w-lg flex-col overflow-y-auto border-s border-masar-border bg-masar-bg p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-masar-border pb-4">
          <div className="space-y-1 text-start">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-bold text-masar-text">{tr("Intervention Audit Trail")}</h2>
              <RiskBadge level={intervention.risk_level} size="sm" />
            </div>
            <p className="text-xs text-masar-muted">
              {intervention.student_name} · {intervention.course_code} ({intervention.course_name})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={tr("Close audit trail")}
            className="rounded-xl border border-masar-border bg-masar-card p-2 text-masar-muted hover:text-masar-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mandatory Approval Lock Notice */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-masar-primary/30 bg-masar-primary/10 p-3.5 text-start">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-masar-primary" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-masar-text">{tr("No student message is sent prior to advisor approval.")}</p>
            <p className="text-xs text-masar-muted">
              Notification status:{" "}
              <strong className="text-masar-cyan">
                {intervention.student_notified
                  ? "Dispatched after explicit advisor approval"
                  : "Held — not sent to student"}
              </strong>
            </p>
          </div>
        </div>

        {/* Audit Timeline */}
        <div className="mt-5 flex-1 space-y-3">
          <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-masar-muted text-start">
            Recorded Events ({intervention.audit_log.length})
          </h3>

          <div className="space-y-3">
            {intervention.audit_log.map((entry) => (
              <GlassCard key={entry.id} padding="sm" className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-masar-primary">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{ACTION_LABELS[entry.action]}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-masar-muted">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{formatAuditTimestamp(entry.timestamp)}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-masar-text">
                  <User className="h-3.5 w-3.5 text-masar-muted" aria-hidden="true" />
                  <span className="font-medium">{tr(entry.actor_name)}</span>
                  <span className="rounded-full border border-masar-border bg-masar-bg/70 px-2 py-0.5 text-[10px] uppercase text-masar-muted">
                    {entry.actor_role}
                  </span>
                </div>

                {entry.note ? (
                  <p className="rounded-lg border border-masar-border/70 bg-masar-bg/65 p-2.5 text-xs leading-relaxed text-masar-muted text-start">
                    {tr(entry.note)}
                  </p>
                ) : null}
              </GlassCard>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
