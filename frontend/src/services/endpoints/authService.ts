import {
  ApiError,
  USE_MOCKS,
  apiRequest,
  simulateMockDelay,
} from "@/services/apiClient";
import { DEMO_USERS, buildMockLoginResponse } from "@/services/mocks/authMock";
import type { LoginRequest, LoginResponse, UserRole } from "@/types/api";

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(220);

    const normalizedEmail = payload.email.trim().toLowerCase();
    if (!normalizedEmail || !payload.password.trim()) {
      throw new ApiError(400, "Please enter both email and password.");
    }

    const matchedRole = (Object.keys(DEMO_USERS) as UserRole[]).find(
      (role) => DEMO_USERS[role].email.toLowerCase() === normalizedEmail,
    );

    if (matchedRole) {
      return buildMockLoginResponse(matchedRole);
    }

    // Infer role from email prefix for convenient demo testing
    if (normalizedEmail.includes("admin") || normalizedEmail.includes("dean")) {
      return buildMockLoginResponse("admin");
    }
    if (normalizedEmail.includes("lecturer") || normalizedEmail.includes("tarek")) {
      return buildMockLoginResponse("lecturer");
    }
    if (normalizedEmail.includes("student") || normalizedEmail.includes("youssef")) {
      return buildMockLoginResponse("student");
    }
    return buildMockLoginResponse("advisor");
  }

  return apiRequest<LoginResponse, LoginRequest>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function loginAsDemoRole(role: UserRole): Promise<LoginResponse> {
  if (!USE_MOCKS) {
    // Real backend: sign in with the seeded demo account so the JWT is genuine.
    return apiRequest<LoginResponse, LoginRequest>("/api/auth/login", {
      method: "POST",
      body: { email: DEMO_USERS[role].email, password: "masar-demo-2026" },
    });
  }
  await simulateMockDelay(120);
  return buildMockLoginResponse(role);
}
