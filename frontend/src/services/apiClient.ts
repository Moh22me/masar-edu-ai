/**
 * Masar EDU AI — Contract-First API Client
 * Supports NEXT_PUBLIC_USE_MOCKS=true|false and JWT Bearer injection.
 */

export const API_BASE_URL: string =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export const USE_MOCKS: boolean =
  process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

const AUTH_TOKEN_STORAGE_KEY = "masar_edu_auth_token";

export class ApiError extends Error {
  readonly status: number;
  readonly details?: string;

  constructor(status: number, message: string, details?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export interface ApiRequestOptions<TBody = undefined> {
  readonly method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  readonly body?: TBody;
  readonly headers?: Record<string, string>;
  readonly signal?: AbortSignal;
}

export async function apiRequest<TResponse, TBody = undefined>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<TResponse> {
  const { method = "GET", body, headers = {}, signal } = options;
  const token = getAuthToken();

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const url = `${API_BASE_URL.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`;

  const response = await fetch(url, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    let errorDetails: string | undefined;

    try {
      const parsed: unknown = await response.json();
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "detail" in parsed &&
        typeof (parsed as { detail: unknown }).detail === "string"
      ) {
        errorMessage = (parsed as { detail: string }).detail;
      } else {
        errorDetails = JSON.stringify(parsed);
      }
    } catch {
      // Fall back to status text
      if (response.statusText) {
        errorMessage = response.statusText;
      }
    }

    throw new ApiError(response.status, errorMessage, errorDetails);
  }

  return (await response.json()) as TResponse;
}

export async function simulateMockDelay(ms = 180): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
