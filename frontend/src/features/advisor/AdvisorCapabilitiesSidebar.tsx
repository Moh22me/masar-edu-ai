"use client";

import {
  BookOpenCheck,
  CalendarRange,
  GitBranch,
  ShieldCheck,
  UserRoundCheck,
  type LucideIcon,
} from "lucide-react";
import { GlassCard } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

interface CapabilityItem {
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

const CAPABILITIES: readonly CapabilityItem[] = [
  {
    number: "1",
    title: "1. Check prerequisites",
    description:
      "Verify required courses, minimum passing grades, and annual Fall/Spring offering schedules.",
    icon: GitBranch,
  },
  {
    number: "2",
    title: "2. Plan the semester",
    description:
      "Simulate \"What if I fail course X?\" to see blocked courses, graduation delay, and next-term options.",
    icon: CalendarRange,
  },
  {
    number: "3",
    title: "3. Explain the rules",
    description:
      "Get plain-language answers on GPA probation caps and registration policies with PDF page citations.",
    icon: BookOpenCheck,
  },
  {
    number: "4",
    title: "4. Escalate to a human",
    description:
      "When a question falls outside verified bylaws, the advisor refuses to guess and points you to Student Affairs.",
    icon: UserRoundCheck,
  },
];

export function AdvisorCapabilitiesSidebar() {
  const { tr } = useLanguage();
  return (
    <aside aria-label={tr("What the AI Academic Advisor can do")} className="space-y-4">
      <GlassCard padding="md" className="space-y-4">
        <div className="space-y-1 text-start">
          <p className="text-xs font-semibold uppercase tracking-wider text-masar-primary">{tr("Capabilities")}</p>
          <h2 className="font-heading text-lg font-bold text-masar-text">{tr("What it can do")}</h2>
        </div>

        <div className="space-y-3">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.number}
                className="flex items-start gap-3 rounded-xl border border-masar-border/80 bg-masar-bg/65 p-3.5 text-start"
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-masar-primary/30 bg-masar-primary/10 text-masar-primary"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-heading text-sm font-semibold text-masar-text">
                    {tr(item.title)}
                  </h3>
                  <p className="text-xs leading-relaxed text-masar-muted">{tr(item.description)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      <GlassCard padding="sm" className="border-masar-cyan/30 bg-masar-cyan/10">
        <div className="flex items-start gap-2.5 text-start">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-masar-cyan" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-masar-text">
            <strong>{tr("Zero-Fabrication Guardrail:")}</strong>{tr("Every grounded answer cites an approved bylaw document and page number. Unverified questions trigger a safe refusal.")}</p>
        </div>
      </GlassCard>
    </aside>
  );
}
