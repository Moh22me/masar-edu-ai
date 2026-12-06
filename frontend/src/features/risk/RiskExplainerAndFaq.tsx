"use client";

import { CalendarClock, GitBranch, GraduationCap, type LucideIcon } from "lucide-react";
import { FaqAccordion, GlassCard, SectionHeader, type FaqItem } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

interface ImpactExplainerCard {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

const IMPACT_EXPLAINERS: readonly ImpactExplainerCard[] = [
  {
    id: "prereqs",
    title: "Prerequisite chains",
    description:
      "Failing a gateway course like Algorithms or Databases blocks multiple senior courses and compresses future semesters.",
    icon: GitBranch,
  },
  {
    id: "once-a-year",
    title: "Once-a-year courses",
    description:
      "Courses offered only in Fall or Spring carry higher urgency because a single failure cannot be retaken next term.",
    icon: CalendarClock,
  },
  {
    id: "final-year",
    title: "Final-year students",
    description:
      "Senior students near graduation have zero schedule buffer, so our impact engine applies a graduation-protection multiplier.",
    icon: GraduationCap,
  },
];

const RISK_FAQS: readonly FaqItem[] = [
  {
    id: "priority-vs-probability",
    question: "Why can a student with 30% failure chance outrank a student with 60%?",
    answer:
      "Because Masar ranks by Priority = Failure Probability × Academic Impact. A final-year student failing a once-a-year prerequisite loses an entire academic year, whereas a second-year student in a course offered every semester can retake it immediately next term.",
  },
  {
    id: "shap-fairness",
    question: "Which features power the SHAP explanations?",
    answer:
      "Only academic and behavioral engagement signals—such as lab completion, midterm trajectory, LMS activity, and curriculum prerequisite graphs. Sensitive demographic fields like gender and nationality are strictly excluded.",
  },
  {
    id: "assistive-only",
    question: "Do risk scores automatically trigger academic penalties or student messages?",
    answer:
      "Never. Risk scores are assistive indicators, not final academic decisions. Any outreach or support plan must be reviewed and explicitly approved by an academic advisor in the Smart Interventions workflow.",
  },
];

export function RiskExplainerAndFaq() {
  const { tr } = useLanguage();
  return (
    <div className="space-y-12">
      <section aria-label={tr("Academic impact factors")} className="space-y-6">
        <SectionHeader
          as="h2"
          eyebrow={tr("Academic Impact Engine")}
          title={tr("Three factors that multiply")}
          highlight={tr("what failing costs")}
          subtitle={tr("Our prerequisite graph weighs every risk score against real university scheduling rules.")}
        />

        <div className="grid gap-5 md:grid-cols-3">
          {IMPACT_EXPLAINERS.map((card) => {
            const Icon = card.icon;
            return (
              <GlassCard key={card.id} hoverable padding="md" className="space-y-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-masar-primary/30 bg-masar-primary/10 text-masar-primary"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-semibold text-masar-text text-start">
                  {tr(card.title)}
                </h3>
                <p className="text-sm leading-relaxed text-masar-muted text-start">
                  {tr(card.description)}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      <FaqAccordion items={RISK_FAQS} defaultOpenId="priority-vs-probability" />
    </div>
  );
}
