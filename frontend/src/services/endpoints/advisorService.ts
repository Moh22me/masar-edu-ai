import { ApiError, USE_MOCKS, apiRequest, simulateMockDelay } from "@/services/apiClient";
import { buildMockAdvisorResponse } from "@/services/mocks/advisorMock";
import type { AdvisorChatRequest, AdvisorChatResponse } from "@/types/api";

export async function sendAdvisorMessage(
  payload: AdvisorChatRequest,
  locale: "en" | "ar" = "en",
): Promise<AdvisorChatResponse> {
  if (!payload.question.trim()) {
    throw new ApiError(400, "Please enter a question for the AI Academic Advisor.");
  }

  if (USE_MOCKS) {
    await simulateMockDelay(350);
    return buildMockAdvisorResponse(payload.question, locale);
  }

  return apiRequest<AdvisorChatResponse, AdvisorChatRequest>("/api/advisor/chat", {
    method: "POST",
    body: { ...payload, locale },
  });
}
