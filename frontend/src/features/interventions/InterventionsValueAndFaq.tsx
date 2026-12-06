"use client";

import { BellRing, Lightbulb, TrendingDown, type LucideIcon } from "lucide-react";
import { FaqAccordion, GlassCard, SectionHeader, type FaqItem } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

interface ValueCard {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

const VALUE_CARDS: readonly ValueCard[] = [
  {
    id: "suggested-action",
    title: "Suggested action",
    description:
      "Each alert arrives paired with a concrete academic support step tailored to the student's course bottleneck.",
    icon: Lightbulb,
  },
  {
    id: "reminders",
    title: "Reminders",
    description:
      "Urgency tags (< 48h, Within 1 Week, Monitor) and manual follow-up checks keep approved cases from slipping.",
    icon: BellRing,
  },
  {
    id: "proof",
    title: "Proof it works",
    description:
      "Before-and-after priority deltas (e.g., Risk 71 → 38) give advisors and leadership clear recovery evidence.",
    icon: TrendingDown,
  },
];

const INTERVENTIONS_FAQS: readonly FaqItem[] = [
  {
    id: "auto-send",
    question: "Can Masar EDU message students automatically?",
    answer:
      "No. Human-in-the-loop governance is strictly enforced: every recommended action stays in Pending until an authorized Academic Advisor explicitly clicks Approve.",
  },
  {
    id: "reject-reason",
    question: "Why is a written reason required when rejecting an intervention?",
    answer:
      "Recording why a recommendation was declined creates an accountable audit trail and helps faculty refine future support templates without losing advisor context.",
  },
  {
    id: "who-can-approve",
    question: "Who can approve or reject intervention cases?",
    answer:
      "Only users signed in with the Advisor role can approve, reject, or run follow-up checks. Lecturers and Admins have read-only visibility into case progress and audit logs.",
  },
];

export function InterventionsValueAndFaq() {
  const { tr } = useLanguage();
  return (
    <div className="space-y-12">
      <section aria-label={tr("Intervention workflow benefits")} className="space-y-6">
        <SectionHeader
          as="h2"
          eyebrow={tr("Closed-Loop Support")}
          title={tr("Built for accountable")}
          highlight={tr("student recovery")}
          subtitle={tr("Every step from alert to follow-up is transparent, advisor-controlled, and measurable.")}
        />

        <div className="grid gap-5 md:grid-cols-3">
          {VALUE_CARDS.map((card) => {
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

      <FaqAccordion items={INTERVENTIONS_FAQS} defaultOpenId="auto-send" />
    </div>
  );
}
