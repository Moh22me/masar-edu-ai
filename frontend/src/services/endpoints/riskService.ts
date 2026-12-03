import { ApiError, USE_MOCKS, apiRequest, simulateMockDelay } from "@/services/apiClient";
import {
  MOCK_IMPACT_DETAILS,
  MOCK_RISK_BOARD,
  MOCK_STUDENT_INSIGHTS,
} from "@/services/mocks/riskMock";
import type { ImpactDetails, StudentInsights, StudentRiskItem } from "@/types/api";

export async function getPriorityBoard(): Promise<readonly StudentRiskItem[]> {
  if (USE_MOCKS) {
    await simulateMockDelay(200);
    return [...MOCK_RISK_BOARD].sort((a, b) => b.priority_score - a.priority_score);
  }

  return apiRequest<StudentRiskItem[]>("/api/risk/priority-board");
}

export async function getStudentRisk(studentId: string): Promise<StudentRiskItem> {
  if (USE_MOCKS) {
    await simulateMockDelay(150);
    const match = MOCK_RISK_BOARD.find((item) => item.student_id === studentId);
    if (!match) {
      throw new ApiError(404, `No risk profile found for student ${studentId}.`);
    }
    return match;
  }

  return apiRequest<StudentRiskItem>(`/api/student/${encodeURIComponent(studentId)}/risk`);
}

export async function getStudentInsights(studentId: string): Promise<StudentInsights> {
  if (USE_MOCKS) {
    await simulateMockDelay(160);
    const existing = MOCK_STUDENT_INSIGHTS[studentId];
    if (existing) {
      return existing;
    }

    const riskItem = MOCK_RISK_BOARD.find((item) => item.student_id === studentId);
    if (!riskItem) {
      throw new ApiError(404, `No insights found for student ${studentId}.`);
    }

    return {
      student_id: riskItem.student_id,
      student_name: riskItem.student_name,
      course_code: riskItem.course_code,
      current_gpa: 2.75,
      credits_completed: riskItem.academic_year * 30 - 6,
      credits_remaining: Math.max(12, 132 - (riskItem.academic_year * 30 - 6)),
      trend: riskItem.trend,
      history: [
        { week: "W4", failure_probability: Math.max(10, riskItem.failure_probability - 6), priority_score: Math.max(15, riskItem.priority_score - 7) },
        { week: "W5", failure_probability: Math.max(10, riskItem.failure_probability - 3), priority_score: Math.max(15, riskItem.priority_score - 4) },
        { week: "W6", failure_probability: riskItem.failure_probability, priority_score: riskItem.priority_score },
      ],
      top_shap_reasons: riskItem.top_shap_reasons,
      assistive_notice: "Risk scores are assistive indicators, not final academic decisions.",
    };
  }

  return apiRequest<StudentInsights>(`/api/student/${encodeURIComponent(studentId)}/insights`);
}

export async function getStudentImpact(
  studentId: string,
  courseId: string,
): Promise<ImpactDetails> {
  if (USE_MOCKS) {
    await simulateMockDelay(150);
    const key = `${studentId}:${courseId}`;
    const existing = MOCK_IMPACT_DETAILS[key];
    if (existing) {
      return existing;
    }

    const riskItem = MOCK_RISK_BOARD.find(
      (item) => item.student_id === studentId || item.course_id === courseId,
    );
    if (!riskItem) {
      throw new ApiError(404, `No impact record found for ${studentId} / ${courseId}.`);
    }

    return {
      course_id: riskItem.course_id,
      course_code: riskItem.course_code,
      course_name: riskItem.course_name,
      impact_score: riskItem.impact_score,
      is_once_a_year: riskItem.is_once_a_year,
      is_final_year_student: riskItem.is_final_year,
      final_year_multiplier: riskItem.is_final_year ? 1.45 : 1.0,
      blocked_courses: ["Dependent Elective Track"],
      expected_delay_semesters: riskItem.is_once_a_year ? 2 : 0,
      summary: riskItem.why_it_matters,
    };
  }

  return apiRequest<ImpactDetails>(
    `/api/student/${encodeURIComponent(studentId)}/impact?course=${encodeURIComponent(courseId)}`,
  );
}
