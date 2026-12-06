"use client";

import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";
import { GlassCard } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

interface LifecycleStep {
  readonly number: string;
  readonly label: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

const STEPS: readonly LifecycleStep[] = [
  {
    number: "1",
    label: "Detect",
    description: "Priority engine flags high-impact risk cases before exam weeks.",
    icon: Activity,
  },
  {
    number: "2",
    label: "Recommend",
    description: "Proposes a targeted academic support action—held in Pending status.",
    icon: Lightbulb,
  },
  {
    number: "3",
    label: "Act",
    description: "Advisor explicitly approves outreach or rejects with a written reason.",
    icon: ClipboardCheck,
  },
  {
    number: "4",
    label: "Measure",
    description: "Follow-up check logs before-and-after priority score recovery.",
    icon: CheckCircle2,
  },
];

export function LifecycleSteps() {
  const { tr } = useLanguage();
  return (
    <GlassCard padding="md" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-base font-semibold text-masar-text">{tr("How a case moves")}</h2>
        <span className="text-xs font-medium text-masar-primary">{tr("Human-in-the-Loop Governance")}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="flex flex-col gap-2 rounded-xl border border-masar-border/80 bg-masar-bg/65 p-4 text-start"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-masar-text">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-masar-primary/15 text-xs font-bold text-masar-primary">
                    {step.number}
                  </span>
                  <span>{tr(step.label)}</span>
                </span>
                <Icon className="h-4 w-4 text-masar-cyan" aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed text-masar-muted">{tr(step.description)}</p>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
