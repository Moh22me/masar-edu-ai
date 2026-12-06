"use client";

import { FaqAccordion, type FaqItem } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

const ADMIN_FAQS: readonly FaqItem[] = [
  {
    id: "privacy",
    question: "Why are student identifiers masked in the Admin Decision Dashboard?",
    answer:
      "Faculty leadership needs cohort-level visibility to allocate TA labs and advising capacity without exposing raw individual student PII. Detailed case outreach remains scoped to assigned Academic Advisors.",
  },
  {
    id: "illustrative",
    question: "Why is the suggested decision impact labeled as illustrative?",
    answer:
      "Expected stabilization ranges are planning estimates derived from synthetic demo data, not guaranteed statistical claims. Every resource allocation decision remains with the Dean and Department Chairs.",
  },
  {
    id: "export",
    question: "How can leadership share term summaries in faculty council meetings?",
    answer:
      "Use the Export CSV button to download structured KPI and cohort priority data, or click Print PDF to generate a clean print-ready faculty briefing for the selected semester.",
  },
];

export function AdminFaq() {
  const { tr } = useLanguage();
  return <FaqAccordion items={ADMIN_FAQS} defaultOpenId="privacy" />;
}
