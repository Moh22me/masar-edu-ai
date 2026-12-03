import { ApiError, USE_MOCKS, apiRequest, simulateMockDelay } from "@/services/apiClient";
import { INITIAL_MOCK_INTERVENTIONS } from "@/services/mocks/interventionsMock";
import type {
  ApproveRequest,
  InterventionActionResponse,
  InterventionCase,
  RejectRequest,
} from "@/types/api";

const mockInterventionsStore: InterventionCase[] = INITIAL_MOCK_INTERVENTIONS.map((item) => ({
  ...item,
  audit_log: [...item.audit_log],
}));

export async function getInterventions(): Promise<readonly InterventionCase[]> {
  if (USE_MOCKS) {
    await simulateMockDelay(180);
    return mockInterventionsStore.map((item) => ({
      ...item,
      audit_log: [...item.audit_log],
    }));
  }

  return apiRequest<InterventionCase[]>("/api/interventions");
}

export async function approveIntervention(
  interventionId: string,
  payload: ApproveRequest = {},
  actorName = "Dr. Mona Abdelrahman",
): Promise<InterventionActionResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(200);
    const index = mockInterventionsStore.findIndex((item) => item.id === interventionId);
    if (index === -1) {
      throw new ApiError(404, `Intervention ${interventionId} not found.`);
    }

    const now = new Date().toISOString();
    const existing = mockInterventionsStore[index];
    const updated: InterventionCase = {
      ...existing,
      status: "approved",
      student_notified: true,
      updated_at: now,
      audit_log: [
        ...existing.audit_log,
        {
          id: `aud-${Date.now()}`,
          action: "approved",
          actor_name: actorName,
          actor_role: "advisor",
          timestamp: now,
          note: payload.advisor_note?.trim() || "Approved by academic advisor.",
        },
      ],
    };

    mockInterventionsStore[index] = updated;
    return {
      intervention: updated,
      message: "Intervention approved and logged to audit trail.",
    };
  }

  return apiRequest<InterventionActionResponse, ApproveRequest>(
    `/api/interventions/${encodeURIComponent(interventionId)}/approve`,
    { method: "POST", body: payload },
  );
}

export async function rejectIntervention(
  interventionId: string,
  payload: RejectRequest,
  actorName = "Dr. Mona Abdelrahman",
): Promise<InterventionActionResponse> {
  const trimmedReason = payload.reason.trim();
  if (!trimmedReason) {
    throw new ApiError(400, "A written rejection reason is required.");
  }

  if (USE_MOCKS) {
    await simulateMockDelay(200);
    const index = mockInterventionsStore.findIndex((item) => item.id === interventionId);
    if (index === -1) {
      throw new ApiError(404, `Intervention ${interventionId} not found.`);
    }

    const now = new Date().toISOString();
    const existing = mockInterventionsStore[index];
    const updated: InterventionCase = {
      ...existing,
      status: "rejected",
      student_notified: false,
      rejection_reason: trimmedReason,
      updated_at: now,
      audit_log: [
        ...existing.audit_log,
        {
          id: `aud-${Date.now()}`,
          action: "rejected",
          actor_name: actorName,
          actor_role: "advisor",
          timestamp: now,
          note: trimmedReason,
        },
      ],
    };

    mockInterventionsStore[index] = updated;
    return {
      intervention: updated,
      message: "Intervention rejected with recorded reason.",
    };
  }

  return apiRequest<InterventionActionResponse, RejectRequest>(
    `/api/interventions/${encodeURIComponent(interventionId)}/reject`,
    { method: "POST", body: { reason: trimmedReason } },
  );
}

export async function checkInterventionFollowUp(
  interventionId: string,
  actorName = "Dr. Mona Abdelrahman",
): Promise<InterventionActionResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(200);
    const index = mockInterventionsStore.findIndex((item) => item.id === interventionId);
    if (index === -1) {
      throw new ApiError(404, `Intervention ${interventionId} not found.`);
    }

    const now = new Date().toISOString();
    const existing = mockInterventionsStore[index];
    const improvedRisk = Math.max(24, existing.risk_before - 28);
    const updated: InterventionCase = {
      ...existing,
      status: "done",
      risk_after: improvedRisk,
      updated_at: now,
      audit_log: [
        ...existing.audit_log,
        {
          id: `aud-${Date.now()}`,
          action: "follow_up_checked",
          actor_name: actorName,
          actor_role: "advisor",
          timestamp: now,
          note: `Manual follow-up check recorded updated priority score (${existing.risk_before} -> ${improvedRisk}).`,
        },
      ],
    };

    mockInterventionsStore[index] = updated;
    return {
      intervention: updated,
      message: "Follow-up recorded and intervention marked done.",
    };
  }

  return apiRequest<InterventionActionResponse>(
    `/api/interventions/${encodeURIComponent(interventionId)}/follow-up`,
    { method: "POST" },
  );
}
