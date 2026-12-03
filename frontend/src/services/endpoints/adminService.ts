import { USE_MOCKS, apiRequest, simulateMockDelay } from "@/services/apiClient";
import { MOCK_ADMIN_SUMMARIES } from "@/services/mocks/adminMock";
import type { AdminSummaryResponse } from "@/types/api";

export async function getUniversitySummary(term = "Fall 2026"): Promise<AdminSummaryResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(220);
    return MOCK_ADMIN_SUMMARIES[term] ?? MOCK_ADMIN_SUMMARIES["Fall 2026"];
  }

  return apiRequest<AdminSummaryResponse>(
    `/api/admin/university-summary?term=${encodeURIComponent(term)}`,
  );
}
