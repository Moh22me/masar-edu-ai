import type { AdvisorChatResponse } from "@/types/api";
import { buildArabicAdvisorResponse } from "./advisorMockAr";

export function buildMockAdvisorResponse(
  question: string,
  locale: "en" | "ar" = "en",
): AdvisorChatResponse {
  if (locale === "ar") {
    return buildArabicAdvisorResponse(question);
  }

  const normalized = question.toLowerCase();
  const timestamp = new Date().toISOString();

  // Case 1: "What if I fail CS 301 / Algorithms?" impact flow
  if (
    normalized.includes("fail") &&
    (normalized.includes("cs 301") || normalized.includes("algorithm"))
  ) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "Failing **CS 301 - Algorithms** has a high academic impact because it is offered **once per academic year (Fall semester only)** and serves as a direct prerequisite for **CS 450 - Capstone** and **CS 412 - Distributed Systems**. As a Level-4 student, failing CS 301 would prevent registering Capstone in the upcoming cycle and delay expected graduation by up to two semesters. Consider attending the TA office hours this week and consulting your academic advisor before the withdrawal deadline.",
      sources: [
        {
          document_title: "FCI Zagazig Credit-Hour Bylaw PDF",
          page_number: 14,
          section: "Article 12 — Course Prerequisites & Offering Schedule",
          excerpt:
            "Core Level-3 courses designated as annual offerings must be completed prior to registering senior Capstone credits.",
        },
        {
          document_title: "CS Department Study Plan 2024–2028",
          page_number: 6,
          section: "Prerequisite Chain Matrix",
          excerpt: "CS 301 (Algorithms) → prerequisite for CS 450 (Capstone) and CS 412 (Distributed Systems).",
        },
      ],
      refused: false,
      impact_summary: {
        course_code: "CS 301",
        course_name: "Algorithms",
        is_once_a_year: true,
        blocked_courses: ["CS 450 - Capstone", "CS 412 - Distributed Systems", "CS 418 - Compiler Design"],
        expected_graduation_delay: "Up to 2 semesters (1 academic year)",
        suggested_next_term_plan: [
          "Prioritize passing CS 301 this term via advisor-approved TA review labs.",
          "Complete remaining non-dependent Level-4 electives (e.g., CS 422 Cloud Computing) in Spring.",
          "Confirm academic standing with Dr. Mona Abdelrahman before Week 10.",
        ],
      },
      timestamp,
    };
  }

  // Case 2: Registering for Algorithms (CS 301) next term
  if (
    (normalized.includes("register") || normalized.includes("next term")) &&
    (normalized.includes("algorithm") || normalized.includes("cs 301"))
  ) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "You can register for **CS 301 - Algorithms** in the **Fall semester** provided you have passed **CS 204 - Data Structures** and **MA 201 - Discrete Math** with at least a D (1.0). Because CS 301 is a **once-a-year Fall offering**, it is not scheduled in the Spring term—plan to take it in Fall so your senior Capstone track stays on schedule.",
      sources: [
        {
          document_title: "FCI Zagazig Credit-Hour Bylaw PDF",
          page_number: 14,
          section: "Article 12 — Annual Course Offerings & Prerequisites",
          excerpt:
            "CS 301 (Algorithms) is offered annually during the Fall semester; prerequisites CS 204 and MA 201 must be cleared prior to enrollment.",
        },
        {
          document_title: "CS Department Study Plan 2024–2028",
          page_number: 6,
          section: "Level-3 Core Registration Sequence",
          excerpt: "Prerequisites for CS 301: CS 204 (Data Structures) and MA 201 (Discrete Math).",
        },
      ],
      refused: false,
      impact_summary: null,
      timestamp,
    };
  }

  // Case 3: GPA under 2.0 / probation / registration limits
  if (normalized.includes("gpa") || normalized.includes("2.0") || normalized.includes("probation")) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "Yes, you can register with a cumulative GPA below **2.0**, but your registration is placed under **Academic Probation** with a capped credit load of **12 to 14 credit hours** per semester (instead of the standard 18 credits). You must meet your Academic Advisor to approve your reduced study plan and prioritize retaking failed core courses to raise your cumulative GPA above 2.0 within two consecutive regular semesters.",
      sources: [
        {
          document_title: "FCI Zagazig Credit-Hour Bylaw PDF",
          page_number: 19,
          section: "Article 17 — Academic Warning & Credit Load Caps",
          excerpt:
            "Students with CGPA < 2.00 are limited to a maximum of 12–14 credit hours and must receive advisor sign-off.",
        },
      ],
      refused: false,
      impact_summary: null,
      timestamp,
    };
  }

  // Case 3: AI / prerequisite questions
  if (normalized.includes("prerequisite") || normalized.includes("ai") || normalized.includes("artificial")) {
    return {
      id: `adv-msg-${Date.now()}`,
      answer:
        "To register for **CS 360 - Introduction to Artificial Intelligence**, you must have successfully passed **CS 204 - Data Structures** and **MA 201 - Discrete Math** with a minimum grade of D (1.0). Passing **ST 202 - Probability & Statistics** concurrently or beforehand is also recommended for the machine learning modules.",
      sources: [
        {
          document_title: "CS Department Study Plan 2024–2028",
          page_number: 9,
          section: "Level-3 Core & AI Track Prerequisites",
          excerpt: "CS 360 requires prior completion of CS 204 and MA 201.",
        },
      ],
      refused: false,
      impact_summary: null,
      timestamp,
    };
  }

  // Case 4: Out-of-scope / unverified policy -> Mandatory Smart Refusal
  return {
    id: `adv-msg-${Date.now()}`,
    answer:
      "I cannot answer this request reliably because it is not covered in the verified **FCI Zagazig Credit-Hour Bylaw** or official department study plan documents currently indexed in Masar EDU AI. To avoid giving inaccurate regulatory advice, please escalate this question directly to **Student Affairs** or your assigned **Academic Advisor**.",
    sources: [],
    refused: true,
    refusal_escalation:
      "Contact FCI Student Affairs Office (Building B, Ground Floor) or book an appointment with your Academic Advisor for an official written ruling.",
    impact_summary: null,
    timestamp,
  };
}
