"use client";

import { FaqAccordion, type FaqItem } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

const ADVISOR_FAQS: readonly FaqItem[] = [
  {
    id: "citations",
    question: "Where do the AI Academic Advisor's answers come from?",
    answer:
      "Every grounded response is retrieved strictly from indexed official documents—such as the FCI Zagazig Credit-Hour Bylaw PDF and CS Department Study Plan—and includes clickable citation chips with exact page numbers.",
  },
  {
    id: "refusal",
    question: "What happens if I ask a question not covered in the bylaws?",
    answer:
      "The advisor triggers a Smart Refusal instead of guessing or fabricating policies, and directs you to the Student Affairs Office or your Academic Advisor for an official ruling.",
  },
  {
    id: "what-if",
    question: "How does the 'What if I fail course X?' simulation work?",
    answer:
      "It queries the curriculum prerequisite graph for your academic standing to identify blocked courses, once-a-year scheduling constraints, expected graduation delay, and a suggested next-term plan.",
  },
];

export function AdvisorFaq() {
  const { tr } = useLanguage();
  return <FaqAccordion items={ADVISOR_FAQS} defaultOpenId="citations" />;
}
