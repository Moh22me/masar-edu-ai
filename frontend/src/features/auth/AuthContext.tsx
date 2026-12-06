"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { USE_MOCKS, clearAuthToken, setAuthToken } from "@/services/apiClient";
import { login as loginRequest, loginAsDemoRole } from "@/services/endpoints/authService";
import type { AuthUser, LoginResponse, UserRole } from "@/types/api";
import { useLanguage } from "@/i18n/LanguageContext";

const AUTH_SESSION_STORAGE_KEY = "masar_edu_auth_session";

interface StoredSession {
  readonly user: AuthUser;
  readonly token: string;
}

const listeners = new Set<() => void>();
let cachedRawSession: string | null | undefined;
let cachedParsedSession: StoredSession | null = null;

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function readStoredSession(): StoredSession | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (raw === cachedRawSession) {
      return cachedParsedSession;
    }
    cachedRawSession = raw;
    if (!raw) {
      cachedParsedSession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as StoredSession;
    if (parsed && parsed.user && parsed.token) {
      cachedParsedSession = parsed;
      return parsed;
    }
    cachedParsedSession = null;
    return null;
  } catch {
    cachedRawSession = null;
    cachedParsedSession = null;
    return null;
  }
}

function writeStoredSession(session: StoredSession | null): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (session) {
      const serialized = JSON.stringify(session);
      window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, serialized);
      setAuthToken(session.token);
      cachedRawSession = serialized;
      cachedParsedSession = session;
    } else {
      window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
      clearAuthToken();
      cachedRawSession = null;
      cachedParsedSession = null;
    }
  } catch {
    // Ignore storage errors
  }
  notifyListeners();
}

function subscribeSession(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === AUTH_SESSION_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getServerSessionSnapshot(): StoredSession | null {
  return null;
}

function subscribeHydration(): () => void {
  return () => {};
}

function getClientHydrated(): boolean {
  return true;
}

function getServerHydrated(): boolean {
  return false;
}

export interface AuthContextValue {
  readonly user: AuthUser | null;
  readonly token: string | null;
  readonly isAuthenticated: boolean;
  readonly isHydrated: boolean;
  readonly isMockMode: boolean;
  readonly login: (email: string, password: string) => Promise<LoginResponse>;
  readonly switchDemoRole: (role: UserRole) => Promise<LoginResponse>;
  readonly logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  readonly children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const session = useSyncExternalStore(
    subscribeSession,
    readStoredSession,
    getServerSessionSnapshot,
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    getClientHydrated,
    getServerHydrated,
  );

  const login = useCallback(async (email: string, password: string): Promise<LoginResponse> => {
    const response = await loginRequest({ email, password });
    writeStoredSession({ user: response.user, token: response.access_token });
    return response;
  }, []);

  const switchDemoRole = useCallback(async (role: UserRole): Promise<LoginResponse> => {
    const response = await loginAsDemoRole(role);
    writeStoredSession({ user: response.user, token: response.access_token });
    return response;
  }, []);

  const logout = useCallback((): void => {
    writeStoredSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.user && session?.token),
      isHydrated,
      isMockMode: USE_MOCKS,
      login,
      switchDemoRole,
      logout,
    }),
    [session, isHydrated, login, switchDemoRole, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
